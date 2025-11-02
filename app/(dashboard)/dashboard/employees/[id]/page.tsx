'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface EmployeeStats {
  employee: {
    id: string
    firstName: string
    lastName: string
    planityName: string
    email: string | null
    phone: string | null
    dateOfBirth: string | null
    hireDate: string | null
    baseSalary: number
    productCommissionRate: number
    isActive: boolean
  }
  personal: {
    age: number | null
    seniority: { years: number; months: number } | null
  }
  ca: {
    totalTTC: number
    moyenParMois: number
    prestations: {
      totalTTC: number
      totalHT: number
      moyenTTC: number
      moyenHT: number
    }
    products: {
      totalTTC: number
      totalHT: number
      moyenTTC: number
      moyenHT: number
    }
    meilleurMois: { period: string; montant: number } | null
    tauxProduitsPrestations: number
  }
  commissions: {
    total: number
    ca: number
    products: number
    moyenne: number
  }
  tips: {
    total: number
    moyen: number
  }
  gains: {
    totaux: number
  }
  activity: {
    moisTravailles: number
    dernierRapport: string | null
  }
  leaves: {
    joursCongesPris: number
    congesEnAttente: number
  }
  commissionRules: Array<{
    id: string
    minAmount: number
    commission: number
  }>
}

export default function EmployeeDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [stats, setStats] = useState<EmployeeStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [params.id])

  async function fetchStats() {
    try {
      const response = await fetch(`/api/employees/${params.id}/stats`)
      if (!response.ok) throw new Error('Erreur')

      const data = await response.json()
      setStats(data)
    } catch (err) {
      console.error(err)
      alert('Erreur lors de la récupération des statistiques')
    } finally {
      setLoading(false)
    }
  }

  function formatCurrency(amount: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
    }).format(amount)
  }

  function formatDate(dateString: string | null): string {
    if (!dateString) return 'Non renseigné'
    return new Date(dateString).toLocaleDateString('fr-FR')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">Chargement...</p>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">Employé non trouvé</p>
      </div>
    )
  }

  const { employee, personal, ca, commissions, tips, gains, activity, leaves, commissionRules } = stats

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            {employee.firstName} {employee.lastName}
          </h1>
          <p className="text-gray-600 mt-1">
            {employee.planityName} • {employee.isActive ? 'Actif' : 'Inactif'}
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => router.push('/dashboard/employees')}>
            Retour à la liste
          </Button>
          <Button onClick={() => router.push(`/dashboard/employees/${employee.id}/edit`)}>
            Modifier
          </Button>
        </div>
      </div>

      {/* Informations Personnelles */}
      <Card>
        <CardHeader>
          <CardTitle>Informations Personnelles</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-gray-600">Email</p>
              <p className="font-semibold">{employee.email || 'Non renseigné'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Téléphone</p>
              <p className="font-semibold">{employee.phone || 'Non renseigné'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Date de naissance</p>
              <p className="font-semibold">{formatDate(employee.dateOfBirth)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Âge</p>
              <p className="font-semibold">{personal.age !== null ? `${personal.age} ans` : 'Non calculé'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Date d'embauche</p>
              <p className="font-semibold">{formatDate(employee.hireDate)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Ancienneté</p>
              <p className="font-semibold">
                {personal.seniority
                  ? `${personal.seniority.years} an${personal.seniority.years > 1 ? 's' : ''} ${personal.seniority.months} mois`
                  : 'Non calculée'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Chiffre d'Affaires */}
      <Card>
        <CardHeader>
          <CardTitle>Chiffre d'Affaires</CardTitle>
          <CardDescription>
            Basé sur {activity.moisTravailles} mois de rapports • Les moyennes excluent les mois partiels
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm text-blue-600 font-medium">CA Total TTC</p>
              <p className="text-2xl font-bold text-blue-900">{formatCurrency(ca.totalTTC)}</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-sm text-green-600 font-medium">CA Moyen / Mois</p>
              <p className="text-2xl font-bold text-green-900">{formatCurrency(ca.moyenParMois)}</p>
            </div>
            {ca.meilleurMois && (
              <div className="bg-purple-50 p-4 rounded-lg">
                <p className="text-sm text-purple-600 font-medium">Meilleur Mois</p>
                <p className="text-2xl font-bold text-purple-900">{formatCurrency(ca.meilleurMois.montant)}</p>
                <p className="text-xs text-purple-600 mt-1">{ca.meilleurMois.period}</p>
              </div>
            )}
            <div className="bg-orange-50 p-4 rounded-lg">
              <p className="text-sm text-orange-600 font-medium">Ratio Produits/Prestations</p>
              <p className="text-2xl font-bold text-orange-900">{ca.tauxProduitsPrestations.toFixed(1)}%</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* CA Prestations */}
            <div className="border rounded-lg p-4">
              <h3 className="font-semibold text-lg mb-3">CA Prestations</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total TTC</span>
                  <span className="font-semibold">{formatCurrency(ca.prestations.totalTTC)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total HT</span>
                  <span className="font-semibold">{formatCurrency(ca.prestations.totalHT)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Moyen TTC / Mois</span>
                  <span className="font-semibold">{formatCurrency(ca.prestations.moyenTTC)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Moyen HT / Mois</span>
                  <span className="font-semibold">{formatCurrency(ca.prestations.moyenHT)}</span>
                </div>
              </div>
            </div>

            {/* CA Produits */}
            <div className="border rounded-lg p-4">
              <h3 className="font-semibold text-lg mb-3">CA Produits</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total TTC</span>
                  <span className="font-semibold">{formatCurrency(ca.products.totalTTC)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total HT</span>
                  <span className="font-semibold">{formatCurrency(ca.products.totalHT)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Moyen TTC / Mois</span>
                  <span className="font-semibold">{formatCurrency(ca.products.moyenTTC)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Moyen HT / Mois</span>
                  <span className="font-semibold">{formatCurrency(ca.products.moyenHT)}</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Commissions & Gains */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Commissions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Total</span>
              <span className="font-bold text-lg">{formatCurrency(commissions.total)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Commission CA</span>
              <span className="font-semibold">{formatCurrency(commissions.ca)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Commission Produits</span>
              <span className="font-semibold">{formatCurrency(commissions.products)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Moyenne / Mois</span>
              <span className="font-semibold">{formatCurrency(commissions.moyenne)}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pourboires & Gains</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Total Pourboires</span>
              <span className="font-semibold">{formatCurrency(tips.total)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Pourboire Moyen / Mois</span>
              <span className="font-semibold">{formatCurrency(tips.moyen)}</span>
            </div>
            <div className="flex justify-between pt-3 border-t">
              <span className="font-semibold">Gains Totaux</span>
              <span className="font-bold text-lg text-green-600">{formatCurrency(gains.totaux)}</span>
            </div>
            <p className="text-xs text-gray-500">Commissions + Pourboires</p>
          </CardContent>
        </Card>
      </div>

      {/* Activité & Congés */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Activité</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Mois travaillés</span>
              <span className="font-semibold">{activity.moisTravailles}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Dernier rapport</span>
              <span className="font-semibold">{activity.dernierRapport || 'Aucun'}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Congés</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Jours de congés pris</span>
              <span className="font-semibold">{leaves.joursCongesPris}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Demandes en attente</span>
              <span className="font-semibold">{leaves.congesEnAttente}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Configuration */}
      <Card>
        <CardHeader>
          <CardTitle>Configuration Salariale</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-gray-600">Salaire de base</p>
              <p className="font-semibold text-lg">{formatCurrency(employee.baseSalary)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-2">Règles de commission CA</p>
              <div className="space-y-2">
                {commissionRules.map((rule) => (
                  <div key={rule.id} className="flex justify-between items-center bg-gray-50 p-3 rounded">
                    <span>À partir de {formatCurrency(rule.minAmount)}</span>
                    <span className="font-semibold">{formatCurrency(rule.commission)}</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm text-gray-600">Taux commission produits</p>
              <p className="font-semibold">{(employee.productCommissionRate * 100).toFixed(0)}%</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
