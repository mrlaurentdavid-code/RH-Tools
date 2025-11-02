import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { sendLeaveRequestApprovedEmail } from '@/lib/email'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireAuth()

    const leaveRequest = await prisma.leaveRequest.findUnique({
      where: { id: params.id },
    })

    if (!leaveRequest) {
      return NextResponse.json(
        { error: 'Demande de congé non trouvée' },
        { status: 404 }
      )
    }

    if (leaveRequest.status !== 'pending') {
      return NextResponse.json(
        { error: 'Cette demande a déjà été traitée' },
        { status: 400 }
      )
    }

    // Calculer le nombre de jours
    const startDate = new Date(leaveRequest.startDate)
    const endDate = new Date(leaveRequest.endDate)
    const diffTime = Math.abs(endDate.getTime() - startDate.getTime())
    const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1

    // Mettre à jour le statut
    const updated = await prisma.leaveRequest.update({
      where: { id: params.id },
      data: {
        status: 'approved',
        approvedBy: user.email,
        approvedAt: new Date(),
      },
    })

    // Créer une entrée Leave si l'employé est trouvé
    if (leaveRequest.employeeId) {
      await prisma.leave.create({
        data: {
          employeeId: leaveRequest.employeeId,
          startDate: leaveRequest.startDate,
          endDate: leaveRequest.endDate,
          type: leaveRequest.type,
          days,
          notes: leaveRequest.reason || `Approuvé par ${user.email}`,
        },
      })
    }

    // Envoyer email de notification
    try {
      await sendLeaveRequestApprovedEmail({
        to: leaveRequest.employeeEmail,
        employeeName: `${leaveRequest.employeeFirstName} ${leaveRequest.employeeLastName}`,
        startDate: leaveRequest.startDate.toLocaleDateString('fr-FR'),
        endDate: leaveRequest.endDate.toLocaleDateString('fr-FR'),
        type: leaveRequest.type,
      })
    } catch (emailError) {
      console.error('Erreur envoi email approbation:', emailError)
      // Continue quand même
    }

    return NextResponse.json(updated)
  } catch (error: any) {
    console.error('Erreur approbation:', error)
    return NextResponse.json(
      { error: error.message || 'Erreur lors de l\'approbation' },
      { status: 500 }
    )
  }
}
