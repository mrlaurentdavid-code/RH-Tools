import { NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/statistics/ca-by-employee - Répartition du CA par employé
export async function GET() {
  try {
    await requireAuth()

    // Récupérer tous les employés avec leurs données de rapport
    const reportEmployees = await prisma.reportEmployee.findMany({
      where: {
        isPartialMonth: false, // Exclure les mois non imputables des stats employés
      },
      include: {
        employee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            isActive: true,
          },
        },
      },
    })

    // Agréger le CA total par employé
    const caByEmployee = reportEmployees.reduce((acc, reportEmp) => {
      const employeeId = reportEmp.employee.id
      const employeeName = `${reportEmp.employee.firstName} ${reportEmp.employee.lastName}`
      const isActive = reportEmp.employee.isActive

      if (!acc[employeeId]) {
        acc[employeeId] = {
          employeeId,
          employeeName,
          isActive,
          totalCA: 0,
        }
      }

      acc[employeeId].totalCA += reportEmp.caTotal

      return acc
    }, {} as Record<string, { employeeId: string; employeeName: string; isActive: boolean; totalCA: number }>)

    // Convertir en tableau et trier par CA décroissant
    const result = Object.values(caByEmployee)
      .sort((a, b) => b.totalCA - a.totalCA)

    return NextResponse.json(result)
  } catch (error) {
    console.error('Error fetching CA statistics:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des statistiques' },
      { status: 500 }
    )
  }
}
