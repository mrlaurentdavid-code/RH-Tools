import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAuth()

    const { id } = await params

    // Récupérer l'employé avec ses relations
    const employee = await prisma.employee.findUnique({
      where: { id },
      include: {
        commissionRules: {
          where: { isActive: true },
          orderBy: { minAmount: 'asc' },
        },
        reportEmployees: {
          include: {
            report: true,
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
        leaveRequests: {
          where: {
            status: { in: ['pending', 'approved'] },
          },
        },
      },
    })

    if (!employee) {
      return NextResponse.json({ error: 'Employé non trouvé' }, { status: 404 })
    }

    // Calculer l'âge
    let age: number | null = null
    if (employee.dateOfBirth) {
      const today = new Date()
      const birthDate = new Date(employee.dateOfBirth)
      age = today.getFullYear() - birthDate.getFullYear()
      const monthDiff = today.getMonth() - birthDate.getMonth()
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--
      }
    }

    // Calculer l'ancienneté (en années et mois)
    let seniority: { years: number; months: number } | null = null
    if (employee.hireDate) {
      const today = new Date()
      const hireDate = new Date(employee.hireDate)
      let years = today.getFullYear() - hireDate.getFullYear()
      let months = today.getMonth() - hireDate.getMonth()

      if (months < 0) {
        years--
        months += 12
      }

      seniority = { years, months }
    }

    // Calculer les statistiques de CA depuis les rapports
    const allReports = employee.reportEmployees

    // IMPORTANT: Exclure les mois non imputables de TOUS les calculs de l'employé
    // (ces mois sont seulement inclus dans les statistiques globales du salon)
    const imputableReports = allReports.filter(r => !r.isPartialMonth)

    const imputableCount = imputableReports.length

    // CA Total (seulement mois imputables pour l'employé)
    const caTotalTTC = imputableReports.reduce((sum, r) => sum + r.caTotal, 0)
    const caMoyenParMois = imputableCount > 0 ? caTotalTTC / imputableCount : 0

    // CA Prestations
    const caPrestationsTTC = imputableReports.reduce((sum, r) => sum + r.caPrestationsTTC, 0)
    const caPrestationsHT = caPrestationsTTC / 1.2 // TVA 20%
    const caPrestationsMoyenTTC = imputableCount > 0 ? caPrestationsTTC / imputableCount : 0
    const caPrestationsMoyenHT = caPrestationsMoyenTTC / 1.2

    // CA Produits
    const caProductsTTC = imputableReports.reduce((sum, r) => sum + r.caProductsTTC, 0)
    const caProductsHT = caProductsTTC / 1.2 // TVA 20%
    const caProductsMoyenTTC = imputableCount > 0 ? caProductsTTC / imputableCount : 0
    const caProductsMoyenHT = caProductsMoyenTTC / 1.2

    // Commissions
    const totalCommissionsCA = imputableReports.reduce((sum, r) => sum + r.commissionCA, 0)
    const totalCommissionsProducts = imputableReports.reduce((sum, r) => sum + r.commissionProducts, 0)
    const totalCommissions = totalCommissionsCA + totalCommissionsProducts
    const commissionMoyenne = imputableCount > 0 ? totalCommissions / imputableCount : 0

    // Pourboires
    const totalTips = imputableReports.reduce((sum, r) => sum + r.tips, 0)
    const tipsMoyen = imputableCount > 0 ? totalTips / imputableCount : 0

    // Gains totaux
    const gainsTotaux = totalCommissions + totalTips

    // Meilleur mois (seulement mois imputables)
    let meilleurMois: { period: string; montant: number } | null = null
    if (imputableReports.length > 0) {
      const bestReport = imputableReports.reduce((best, current) =>
        current.caTotal > best.caTotal ? current : best
      )
      meilleurMois = {
        period: bestReport.report.period,
        montant: bestReport.caTotal,
      }
    }

    // Congés
    const congesPending = employee.leaveRequests.filter(lr => lr.status === 'pending').length
    const congesApproved = employee.leaveRequests.filter(lr => lr.status === 'approved')
    const totalJoursConges = congesApproved.reduce((sum, lr) => {
      const start = new Date(lr.startDate)
      const end = new Date(lr.endDate)
      const diffTime = Math.abs(end.getTime() - start.getTime())
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1
      return sum + diffDays
    }, 0)

    // Dernier rapport (seulement mois imputables)
    const dernierRapport = imputableReports.length > 0 ? imputableReports[0].report.period : null

    // Taux produits/prestations
    const tauxProduitsPrestations = caPrestationsTTC > 0
      ? (caProductsTTC / caPrestationsTTC) * 100
      : 0

    return NextResponse.json({
      employee: {
        id: employee.id,
        firstName: employee.firstName,
        lastName: employee.lastName,
        planityName: employee.planityName,
        email: employee.email,
        phone: employee.phone,
        dateOfBirth: employee.dateOfBirth,
        hireDate: employee.hireDate,
        baseSalary: employee.baseSalary,
        productCommissionRate: employee.productCommissionRate,
        isActive: employee.isActive,
      },
      personal: {
        age,
        seniority,
      },
      ca: {
        totalTTC: caTotalTTC,
        moyenParMois: caMoyenParMois,
        prestations: {
          totalTTC: caPrestationsTTC,
          totalHT: caPrestationsHT,
          moyenTTC: caPrestationsMoyenTTC,
          moyenHT: caPrestationsMoyenHT,
        },
        products: {
          totalTTC: caProductsTTC,
          totalHT: caProductsHT,
          moyenTTC: caProductsMoyenTTC,
          moyenHT: caProductsMoyenHT,
        },
        meilleurMois,
        tauxProduitsPrestations,
      },
      commissions: {
        total: totalCommissions,
        ca: totalCommissionsCA,
        products: totalCommissionsProducts,
        moyenne: commissionMoyenne,
      },
      tips: {
        total: totalTips,
        moyen: tipsMoyen,
      },
      gains: {
        totaux: gainsTotaux,
      },
      activity: {
        moisTravailles: imputableCount,
        dernierRapport,
      },
      leaves: {
        joursCongesPris: totalJoursConges,
        congesEnAttente: congesPending,
      },
      commissionRules: employee.commissionRules,
    })
  } catch (error: any) {
    console.error('Erreur récupération stats employé:', error)
    return NextResponse.json(
      { error: error.message || 'Erreur lors de la récupération des statistiques' },
      { status: 500 }
    )
  }
}
