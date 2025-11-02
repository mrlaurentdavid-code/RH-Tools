import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    await requireAuth()

    const settings = await prisma.settings.findMany()

    // Convertir en objet clé-valeur
    const settingsObj = settings.reduce((acc, setting) => {
      acc[setting.key] = setting.value
      return acc
    }, {} as Record<string, string>)

    // Valeurs par défaut si non définies
    const defaults = {
      email_default_recipient: 'compta@apex-horizon.com',
      email_subject_template: 'Déclarations de salaires - {month} {year}',
      email_body_template: `Bonjour,

Veuillez trouver ci-dessous les déclarations de salaires pour la période du {startDate} au {endDate} :

{declarations}

Cordialement,
Apex Horizon`
    }

    return NextResponse.json({ ...defaults, ...settingsObj })
  } catch (error: any) {
    console.error('Error fetching settings:', error)
    return NextResponse.json(
      { error: error.message || 'Erreur lors de la récupération des paramètres' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    await requireAuth()

    const body = await request.json()
    const { key, value } = body

    if (!key || value === undefined) {
      return NextResponse.json(
        { error: 'Clé et valeur requises' },
        { status: 400 }
      )
    }

    // Upsert le paramètre
    const setting = await prisma.settings.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    })

    return NextResponse.json(setting)
  } catch (error: any) {
    console.error('Error updating setting:', error)
    return NextResponse.json(
      { error: error.message || 'Erreur lors de la mise à jour du paramètre' },
      { status: 500 }
    )
  }
}
