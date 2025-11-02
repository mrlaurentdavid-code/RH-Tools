import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import { z } from 'zod'

const createEmployeeSchema = z.object({
  firstName: z.string().min(1, 'Le prénom est requis'),
  lastName: z.string().min(1, 'Le nom est requis'),
  planityName: z.string().min(1, 'Le nom Planity est requis'),
  baseSalary: z.number().positive('Le salaire doit être positif'),
  productCommissionRate: z.number().min(0).max(1).default(0.20),
})

// GET /api/employees - Liste tous les employés
export async function GET() {
  try {
    await requireAuth()

    const employees = await prisma.employee.findMany({
      where: { isActive: true },
      include: {
        commissionRules: {
          where: { isActive: true },
          orderBy: { minAmount: 'asc' },
        },
      },
      orderBy: { firstName: 'asc' },
    })

    return NextResponse.json(employees)
  } catch (error) {
    console.error('Error fetching employees:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des employés' },
      { status: 500 }
    )
  }
}

// POST /api/employees - Créer un nouvel employé
export async function POST(request: NextRequest) {
  try {
    await requireAuth()

    const body = await request.json()
    const data = createEmployeeSchema.parse(body)

    // Vérifier que le planityName n'existe pas déjà
    const existing = await prisma.employee.findUnique({
      where: { planityName: data.planityName },
    })

    if (existing) {
      return NextResponse.json(
        { error: 'Un employé avec ce nom Planity existe déjà' },
        { status: 400 }
      )
    }

    // Créer l'employé avec les règles de commission par défaut
    const employee = await prisma.employee.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        planityName: data.planityName,
        baseSalary: data.baseSalary,
        productCommissionRate: data.productCommissionRate,
        commissionRules: {
          create: [
            { minAmount: 6000, commission: 100 },
            { minAmount: 7500, commission: 350 },
            { minAmount: 8500, commission: 650 },
          ],
        },
      },
      include: {
        commissionRules: true,
      },
    })

    return NextResponse.json(employee, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Données invalides', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Error creating employee:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la création de l\'employé' },
      { status: 500 }
    )
  }
}
