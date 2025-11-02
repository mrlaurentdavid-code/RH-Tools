import { NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/statistics/salon-global - Statistiques globales du salon (TOUS les mois inclus)
export async function GET() {
  try {
    await requireAuth()

    // Récupérer TOUS les rapports employés (y compris les mois non imputables)
    const allReportEmployees = await prisma.reportEmployee.findMany({
      include: {
        report: {
          select: {
            period: true,
          },
        },
        employee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    })

    // Statistiques globales
    const totalReports = allReportEmployees.length
    const totalCATTC = allReportEmployees.reduce((sum, r) => sum + r.caTotal, 0)
    const totalCAPrestationsTTC = allReportEmployees.reduce((sum, r) => sum + r.caPrestationsTTC, 0)
    const totalCAProductsTTC = allReportEmployees.reduce((sum, r) => sum + r.caProductsTTC, 0)
    const totalCommissionsCA = allReportEmployees.reduce((sum, r) => sum + r.commissionCA, 0)
    const totalCommissionsProducts = allReportEmployees.reduce((sum, r) => sum + r.commissionProducts, 0)
    const totalTips = allReportEmployees.reduce((sum, r) => sum + r.tips, 0)

    // Statistiques par type de mois
    const imputableMonths = allReportEmployees.filter(r => !r.isPartialMonth)
    const nonImputableMonths = allReportEmployees.filter(r => r.isPartialMonth)

    const imputableCount = imputableMonths.length
    const nonImputableCount = nonImputableMonths.length

    const imputableCA = imputableMonths.reduce((sum, r) => sum + r.caTotal, 0)
    const nonImputableCA = nonImputableMonths.reduce((sum, r) => sum + r.caTotal, 0)

    // Répartition du CA par employé (TOUS les mois)
    const caByEmployee = allReportEmployees.reduce((acc, reportEmp) => {
      const employeeId = reportEmp.employee.id
      const employeeName = `${reportEmp.employee.firstName} ${reportEmp.employee.lastName}`

      if (!acc[employeeId]) {
        acc[employeeId] = {
          employeeId,
          employeeName,
          totalCA: 0,
          imputableCA: 0,
          nonImputableCA: 0,
        }
      }

      acc[employeeId].totalCA += reportEmp.caTotal

      if (reportEmp.isPartialMonth) {
        acc[employeeId].nonImputableCA += reportEmp.caTotal
      } else {
        acc[employeeId].imputableCA += reportEmp.caTotal
      }

      return acc
    }, {} as Record<string, { employeeId: string; employeeName: string; totalCA: number; imputableCA: number; nonImputableCA: number }>)

    const employeesList = Object.values(caByEmployee).sort((a, b) => b.totalCA - a.totalCA)

    // Nombre d'employés uniques
    const uniqueEmployees = new Set(allReportEmployees.map(r => r.employee.id))

    return NextResponse.json({
      global: {
        totalReports,
        totalEmployees: uniqueEmployees.size,
        totalCATTC,
        totalCAPrestationsTTC,
        totalCAProductsTTC,
        totalCommissions: totalCommissionsCA + totalCommissionsProducts,
        totalCommissionsCA,
        totalCommissionsProducts,
        totalTips,
        averageCAPerReport: totalReports > 0 ? totalCATTC / totalReports : 0,
      },
      breakdown: {
        imputable: {
          count: imputableCount,
          totalCA: imputableCA,
          percentage: totalCATTC > 0 ? (imputableCA / totalCATTC) * 100 : 0,
        },
        nonImputable: {
          count: nonImputableCount,
          totalCA: nonImputableCA,
          percentage: totalCATTC > 0 ? (nonImputableCA / totalCATTC) * 100 : 0,
        },
      },
      employees: employeesList,
    })
  } catch (error) {
    console.error('Error fetching global salon statistics:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des statistiques globales' },
      { status: 500 }
    )
  }
}
