import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import { z } from 'zod'

const updateEmployeeSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  planityName: z.string().min(1).optional(),
  email: z.string().email().optional().nullable(),
  phone: z.string().optional().nullable(),
  dateOfBirth: z.string().datetime().optional().nullable(),
  hireDate: z.string().datetime().optional().nullable(),
  baseSalary: z.number().positive().optional(),
  productCommissionRate: z.number().min(0).max(1).optional(),
  workingDays: z.string().optional(),
  isActive: z.boolean().optional(),
})

// GET /api/employees/[id] - Récupérer un employé
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAuth()
    const { id } = await params

    const employee = await prisma.employee.findUnique({
      where: { id },
      include: {
        commissionRules: {
          orderBy: { minAmount: 'asc' },
        },
        leaves: {
          orderBy: { startDate: 'desc' },
        },
      },
    })

    if (!employee) {
      return NextResponse.json(
        { error: 'Employé non trouvé' },
        { status: 404 }
      )
    }

    return NextResponse.json(employee)
  } catch (error) {
    console.error('Error fetching employee:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération de l\'employé' },
      { status: 500 }
    )
  }
}

// PATCH /api/employees/[id] - Mettre à jour un employé
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAuth()
    const { id } = await params

    const body = await request.json()
    const data = updateEmployeeSchema.parse(body)

    // Si on change le planityName, vérifier qu'il n'existe pas déjà
    if (data.planityName) {
      const existing = await prisma.employee.findFirst({
        where: {
          planityName: data.planityName,
          NOT: { id },
        },
      })

      if (existing) {
        return NextResponse.json(
          { error: 'Un employé avec ce nom Planity existe déjà' },
          { status: 400 }
        )
      }
    }

    const employee = await prisma.employee.update({
      where: { id },
      data,
      include: {
        commissionRules: true,
      },
    })

    return NextResponse.json(employee)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Données invalides', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Error updating employee:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour de l\'employé' },
      { status: 500 }
    )
  }
}

// DELETE /api/employees/[id] - Désactiver un employé (soft delete)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAuth()
    const { id } = await params

    const employee = await prisma.employee.update({
      where: { id },
      data: { isActive: false },
    })

    return NextResponse.json(employee)
  } catch (error) {
    console.error('Error deleting employee:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la suppression de l\'employé' },
      { status: 500 }
    )
  }
}
