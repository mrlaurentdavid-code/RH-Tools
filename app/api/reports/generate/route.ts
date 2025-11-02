import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { parsePlanityExcel, matchEmployeeName } from '@/lib/excel'
import { calculateCommissionCA, calculateCommissionProducts, calculateEmployeeWorkDays } from '@/lib/calculations'
import { applyTemplate } from '@/lib/template'
import crypto from 'crypto'

export async function POST(request: NextRequest) {
  try {
    await requireAuth()

    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json(
        { error: 'Fichier requis' },
        { status: 400 }
      )
    }

    // Parser le fichier Excel
    const excelData = await parsePlanityExcel(file)

    // Récupérer tous les employés actifs
    const employees = await prisma.employee.findMany({
      where: { isActive: true },
      include: {
        commissionRules: {
          where: { isActive: true },
        },
        leaves: true,
      },
    })

    // Calculer le hash du fichier
    const buffer = await file.arrayBuffer()
    const fileHash = crypto
      .createHash('sha256')
      .update(Buffer.from(buffer))
      .digest('hex')

    // Créer la période (format YYYY-MM)
    const period = `${excelData.period.start.getFullYear()}-${String(
      excelData.period.start.getMonth() + 1
    ).padStart(2, '0')}`

    // Vérifier si un rapport existe déjà pour cette période
    const existingReport = await prisma.report.findUnique({
      where: { period },
    })

    if (existingReport) {
      return NextResponse.json(
        { error: 'Un rapport existe déjà pour cette période' },
        { status: 400 }
      )
    }

    // Récupérer le template actif
    const template = await prisma.template.findFirst({
      where: { isActive: true },
    })

    const templateContent = template?.content || `Employé: {firstName} {lastName}
Prime CA: {commissionCA}€
Prime produit: {commissionProducts}€
Pourboire: {tips}€
Congés: {leaves}`

    // Matcher les employés et calculer les primes
    const reportEmployees = []
    const warnings: string[] = []

    for (const employee of employees) {
      // Trouver les données Planity pour cet employé
      const stats = excelData.stats.find(s =>
        matchEmployeeName(s.collaborateur, employee.planityName)
      )

      const tipsData = excelData.tips.find(t =>
        matchEmployeeName(t.collaborateur, employee.planityName)
      )

      if (!stats) {
        warnings.push(
          `Employé ${employee.firstName} ${employee.lastName} (${employee.planityName}) non trouvé dans l'export`
        )
        continue
      }

      // Calculer les primes
      const commissionCA = calculateCommissionCA(
        stats.caPrestations,
        employee.commissionRules
      )

      const commissionProducts = calculateCommissionProducts(
        stats.caProducts,
        employee.productCommissionRate
      )

      const tips = tipsData?.tips || 0

      // Gérer les congés
      const monthLeaves = employee.leaves.filter(leave => {
        const leaveStart = new Date(leave.startDate)
        const leaveEnd = new Date(leave.endDate)
        return (
          (leaveStart >= excelData.period.start && leaveStart <= excelData.period.end) ||
          (leaveEnd >= excelData.period.start && leaveEnd <= excelData.period.end)
        )
      })

      let leavesText = '0'
      let leaveDays = 0

      if (monthLeaves.length > 0) {
        const leave = monthLeaves[0] // Prendre le premier congé du mois
        const startDate = new Date(leave.startDate)
        const endDate = new Date(leave.endDate)

        const options: Intl.DateTimeFormatOptions = {
          weekday: 'long',
          day: 'numeric',
          month: 'long'
        }

        const start = startDate.toLocaleDateString('fr-FR', options)
        const end = endDate.toLocaleDateString('fr-FR', options)

        leavesText = `du ${start} au ${end} inclus.`
        leaveDays = leave.days
      }

      // Calculer jours travaillés selon les jours ouvrables de l'employé
      const workDays = calculateEmployeeWorkDays(
        excelData.period.start,
        excelData.period.end,
        employee.workingDays,
        leaveDays
      )

      // Générer le texte
      const monthName = excelData.period.start.toLocaleDateString('fr-FR', { month: 'long' })
      const year = excelData.period.start.getFullYear().toString()

      const generatedText = applyTemplate(templateContent, {
        firstName: employee.firstName,
        lastName: employee.lastName,
        fullName: `${employee.firstName} ${employee.lastName}`,
        commissionCA,
        commissionProducts,
        tips,
        leaves: leavesText,
        baseSalary: employee.baseSalary,
        caPrestations: stats.caPrestations,
        caProducts: stats.caProducts,
        caTotal: stats.caTotal,
        month: monthName,
        year,
      })

      reportEmployees.push({
        employeeId: employee.id,
        caPrestationsTTC: stats.caPrestations,
        caProductsTTC: stats.caProducts,
        caTotal: stats.caTotal,
        commissionCA,
        commissionProducts,
        tips,
        leaves: leavesText,
        leaveDays,
        workDays,
        generatedText,
      })
    }

    // Créer le rapport
    const report = await prisma.report.create({
      data: {
        period,
        startDate: excelData.period.start,
        endDate: excelData.period.end,
        excelFileName: file.name,
        excelFileHash: fileHash,
        employees: {
          create: reportEmployees,
        },
      },
      include: {
        employees: {
          include: {
            employee: true,
          },
        },
      },
    })

    // Générer le texte complet du rapport
    const reportText = report.employees
      .map(emp => emp.generatedText)
      .join('\n\n---\n\n')

    // Formatter les données pour le frontend
    const employeesForDisplay = report.employees.map(emp => ({
      name: `${emp.employee.firstName} ${emp.employee.lastName}`,
      caPrestationsTTC: emp.caPrestationsTTC,
      commissionCA: emp.commissionCA,
      caProductsHT: emp.caProductsTTC, // Note: stored as TTC but shown as HT in display
      commissionProducts: emp.commissionProducts,
      tips: emp.tips,
      totalGross: emp.commissionCA + emp.commissionProducts + emp.tips,
    }))

    return NextResponse.json({
      period,
      reportText,
      employees: employeesForDisplay,
      reportId: report.id,
      warnings,
    })
  } catch (error: any) {
    console.error('Error generating report:', error)
    return NextResponse.json(
      { error: error.message || 'Erreur lors de la génération du rapport' },
      { status: 500 }
    )
  }
}
