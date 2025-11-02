import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// PATCH /api/reports/employees/[id] - Mettre à jour le statut mois partiel
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAuth()

    const { id } = await params
    const body = await request.json()
    const { isPartialMonth } = body

    if (typeof isPartialMonth !== 'boolean') {
      return NextResponse.json(
        { error: 'isPartialMonth doit être un booléen' },
        { status: 400 }
      )
    }

    const reportEmployee = await prisma.reportEmployee.update({
      where: { id },
      data: { isPartialMonth },
    })

    return NextResponse.json(reportEmployee)
  } catch (error: any) {
    console.error('Erreur mise à jour mois partiel:', error)
    return NextResponse.json(
      { error: error.message || 'Erreur lors de la mise à jour' },
      { status: 500 }
    )
  }
}
