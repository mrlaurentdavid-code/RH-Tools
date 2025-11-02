import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import { z } from 'zod'

const createRuleSchema = z.object({
  employeeId: z.string(),
  minAmount: z.number().positive(),
  commission: z.number().positive(),
})

const updateRuleSchema = z.object({
  id: z.string(),
  minAmount: z.number().positive().optional(),
  commission: z.number().positive().optional(),
  isActive: z.boolean().optional(),
})

// POST /api/commission-rules - Créer une nouvelle règle
export async function POST(request: NextRequest) {
  try {
    await requireAuth()

    const body = await request.json()
    const data = createRuleSchema.parse(body)

    const rule = await prisma.commissionRule.create({
      data,
    })

    return NextResponse.json(rule, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Données invalides', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Error creating commission rule:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la création de la règle' },
      { status: 500 }
    )
  }
}

// PATCH /api/commission-rules - Mettre à jour une règle
export async function PATCH(request: NextRequest) {
  try {
    await requireAuth()

    const body = await request.json()
    const data = updateRuleSchema.parse(body)

    const { id, ...updateData } = data

    const rule = await prisma.commissionRule.update({
      where: { id },
      data: updateData,
    })

    return NextResponse.json(rule)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Données invalides', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Error updating commission rule:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour de la règle' },
      { status: 500 }
    )
  }
}

// DELETE /api/commission-rules?id=xxx - Supprimer une règle
export async function DELETE(request: NextRequest) {
  try {
    await requireAuth()

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: 'ID requis' },
        { status: 400 }
      )
    }

    await prisma.commissionRule.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting commission rule:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la suppression de la règle' },
      { status: 500 }
    )
  }
}
