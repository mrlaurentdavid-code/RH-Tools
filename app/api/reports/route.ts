import { NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/reports - Liste tous les rapports
export async function GET() {
  try {
    await requireAuth()

    const reports = await prisma.report.findMany({
      include: {
        employees: {
          include: {
            employee: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
      orderBy: { generatedAt: 'desc' },
    })

    // Ajouter les stats CA pour chaque rapport
    const reportsWithStats = reports.map(report => {
      const totalCA = report.employees.reduce((sum, emp) => sum + emp.caTotal, 0)
      const totalCommissions = report.employees.reduce((sum, emp) => sum + emp.commissionCA + emp.commissionProducts, 0)
      const totalTips = report.employees.reduce((sum, emp) => sum + emp.tips, 0)

      return {
        ...report,
        stats: {
          totalCA,
          totalCommissions,
          totalTips,
        },
      }
    })

    return NextResponse.json(reportsWithStats)
  } catch (error) {
    console.error('Error fetching reports:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des rapports' },
      { status: 500 }
    )
  }
}
