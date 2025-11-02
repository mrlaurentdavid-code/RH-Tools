import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { fetchLeaveRequests } from '@/lib/google-sheets'
import { sendLeaveRequestReceivedEmail } from '@/lib/email'

function parseFrenchDate(dateStr: string): Date | null {
  if (!dateStr || dateStr.trim() === '') return null

  // Essayer le format ISO d'abord (YYYY-MM-DD)
  const isoMatch = dateStr.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/)
  if (isoMatch) {
    const year = parseInt(isoMatch[1], 10)
    const month = parseInt(isoMatch[2], 10) - 1
    const day = parseInt(isoMatch[3], 10)
    const date = new Date(year, month, day)
    if (!isNaN(date.getTime())) return date
  }

  // Essayer le format français (DD/MM/YYYY ou D/M/YYYY)
  const frenchMatch = dateStr.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/)
  if (frenchMatch) {
    const day = parseInt(frenchMatch[1], 10)
    const month = parseInt(frenchMatch[2], 10) - 1
    const year = parseInt(frenchMatch[3], 10)
    const date = new Date(year, month, day)
    if (!isNaN(date.getTime())) return date
  }

  // Essayer le format américain (MM/DD/YYYY)
  const usMatch = dateStr.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/)
  if (usMatch) {
    const month = parseInt(usMatch[1], 10) - 1
    const day = parseInt(usMatch[2], 10)
    const year = parseInt(usMatch[3], 10)
    const date = new Date(year, month, day)
    if (!isNaN(date.getTime())) return date
  }

  return null
}

export async function POST(request: NextRequest) {
  try {
    await requireAuth()

    // Récupérer les demandes depuis Google Sheets
    const sheetRows = await fetchLeaveRequests()

    let newCount = 0
    let errorCount = 0
    const errors: string[] = []

    for (const row of sheetRows) {
      try {
        // Vérifier si cette ligne a déjà été importée
        const existing = await prisma.leaveRequest.findUnique({
          where: { googleSheetRowId: row.rowId },
        })

        if (existing) {
          continue // Déjà importé
        }

        // Validation des données
        if (!row.firstName || !row.lastName) {
          errors.push(`Ligne ${row.rowId}: prénom ou nom manquant`)
          errorCount++
          continue
        }

        if (!row.email || !row.email.includes('@')) {
          errors.push(`Ligne ${row.rowId}: email invalide (${row.email})`)
          errorCount++
          continue
        }

        // Parser les dates
        const startDate = parseFrenchDate(row.startDate)
        const endDate = parseFrenchDate(row.endDate)

        if (!startDate || !endDate) {
          errors.push(`Ligne ${row.rowId}: dates invalides - début: "${row.startDate}" fin: "${row.endDate}"`)
          errorCount++
          continue
        }

        // Chercher l'employé correspondant par email
        const employee = await prisma.employee.findFirst({
          where: {
            email: row.email,
            isActive: true,
          },
        })

        // Créer la demande de congé
        const leaveRequest = await prisma.leaveRequest.create({
          data: {
            employeeId: employee?.id,
            employeeFirstName: row.firstName,
            employeeLastName: row.lastName,
            employeeEmail: row.email,
            startDate,
            endDate,
            type: row.type,
            reason: row.reason,
            googleSheetRowId: row.rowId,
          },
        })

        // Envoyer email de confirmation de réception
        try {
          await sendLeaveRequestReceivedEmail({
            to: row.email,
            employeeName: `${row.firstName} ${row.lastName}`,
            startDate: row.startDate,
            endDate: row.endDate,
            type: row.type,
            reason: row.reason,
          })

          await prisma.leaveRequest.update({
            where: { id: leaveRequest.id },
            data: { notificationSent: true },
          })
        } catch (emailError) {
          console.error(`Erreur envoi email pour ${row.email}:`, emailError)
          // On continue quand même, l'important est que la demande soit créée
        }

        newCount++
      } catch (rowError: any) {
        console.error(`Erreur traitement ligne ${row.rowId}:`, rowError)
        errors.push(`Ligne ${row.rowId}: ${rowError.message}`)
        errorCount++
      }
    }

    return NextResponse.json({
      success: true,
      imported: newCount,
      errors: errorCount,
      errorDetails: errors,
      total: sheetRows.length,
    })
  } catch (error: any) {
    console.error('Erreur sync Google Sheets:', error)
    return NextResponse.json(
      { error: error.message || 'Erreur lors de la synchronisation' },
      { status: 500 }
    )
  }
}
