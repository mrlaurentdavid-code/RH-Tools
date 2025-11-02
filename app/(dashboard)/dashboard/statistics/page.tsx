'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'
import { formatCurrency } from '@/lib/format'

interface EmployeeCAData {
  employeeId: string
  employeeName: string
  isActive: boolean
  totalCA: number
}

interface SalonGlobalData {
  global: {
    totalReports: number
    totalEmployees: number
    totalCATTC: number
    totalCAPrestationsTTC: number
    totalCAProductsTTC: number
    totalCommissions: number
    totalCommissionsCA: number
    totalCommissionsProducts: number
    totalTips: number
    averageCAPerReport: number
  }
  breakdown: {
    imputable: {
      count: number
      totalCA: number
      percentage: number
    }
    nonImputable: {
      count: number
      totalCA: number
      percentage: number
    }
  }
  employees: Array<{
    employeeId: string
    employeeName: string
    totalCA: number
    imputableCA: number
    nonImputableCA: number
  }>
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658', '#ff7c7c', '#8dd1e1', '#d0ed57']

export default function StatisticsPage() {
  const [caData, setCAData] = useState<EmployeeCAData[]>([])
  const [globalData, setGlobalData] = useState<SalonGlobalData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCAData()
    fetchGlobalData()
  }, [])

  async function fetchCAData() {
    try {
      const response = await fetch('/api/statistics/ca-by-employee')
      if (!response.ok) throw new Error('Erreur')

      const data = await response.json()
      setCAData(data)
    } catch (err) {
      console.error('Erreur lors du chargement des statistiques:', err)
    } finally {
      setLoading(false)
    }
  }

  async function fetchGlobalData() {
    try {
      const response = await fetch('/api/statistics/salon-global')
      if (!response.ok) throw new Error('Erreur')

      const data = await response.json()
      setGlobalData(data)
    } catch (err) {
      console.error('Erreur lors du chargement des statistiques globales:', err)
    }
  }

  const totalCA = caData.reduce((sum, emp) => sum + emp.totalCA, 0)

  // Préparer les données pour le camembert
  const chartData = caData.map(emp => ({
    name: emp.employeeName,
    value: emp.totalCA,
    percentage: totalCA > 0 ? ((emp.totalCA / totalCA) * 100).toFixed(1) : '0',
  }))

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded shadow-lg">
          <p className="font-semibold">{payload[0].name}</p>
          <p className="text-blue-600">{formatCurrency(payload[0].value)}</p>
          <p className="text-gray-600 text-sm">{payload[0].payload.percentage}%</p>
        </div>
      )
    }
    return null
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">Chargement...</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Statistiques</h1>
        <p className="text-gray-600 mt-1">
          Vue d'ensemble des performances du salon et par employé
        </p>
      </div>

      {caData.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-500">
              Aucune donnée de chiffre d'affaires disponible
            </p>
            <p className="text-sm text-gray-400 mt-2">
              Générez des rapports pour voir les statistiques
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Statistiques globales du salon */}
          {globalData && (
            <div className="space-y-6">
              <div className="border-b pb-3">
                <h2 className="text-2xl font-bold">📊 Statistiques globales du salon</h2>
                <p className="text-sm text-gray-600 mt-1">
                  Inclut TOUS les mois (y compris les mois non imputables)
                </p>
              </div>

              {/* Cartes résumé global */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardDescription>CA Total TTC</CardDescription>
                    <CardTitle className="text-2xl text-blue-600">
                      {formatCurrency(globalData.global.totalCATTC)}
                    </CardTitle>
                  </CardHeader>
                </Card>
                <Card>
                  <CardHeader className="pb-3">
                    <CardDescription>Prestations TTC</CardDescription>
                    <CardTitle className="text-2xl text-green-600">
                      {formatCurrency(globalData.global.totalCAPrestationsTTC)}
                    </CardTitle>
                  </CardHeader>
                </Card>
                <Card>
                  <CardHeader className="pb-3">
                    <CardDescription>Produits TTC</CardDescription>
                    <CardTitle className="text-2xl text-purple-600">
                      {formatCurrency(globalData.global.totalCAProductsTTC)}
                    </CardTitle>
                  </CardHeader>
                </Card>
                <Card>
                  <CardHeader className="pb-3">
                    <CardDescription>Commissions totales</CardDescription>
                    <CardTitle className="text-2xl text-orange-600">
                      {formatCurrency(globalData.global.totalCommissions)}
                    </CardTitle>
                  </CardHeader>
                </Card>
              </div>

              {/* Répartition mois imputables / non imputables */}
              <Card>
                <CardHeader>
                  <CardTitle>Répartition des mois</CardTitle>
                  <CardDescription>
                    Distinction entre mois imputables (comptés dans les stats employés) et non imputables (essais, départs)
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-green-900">Mois imputables</h3>
                        <span className="text-sm text-green-700 bg-green-200 px-2 py-1 rounded">
                          {globalData.breakdown.imputable.count} mois
                        </span>
                      </div>
                      <p className="text-2xl font-bold text-green-700">
                        {formatCurrency(globalData.breakdown.imputable.totalCA)}
                      </p>
                      <p className="text-sm text-green-600 mt-1">
                        {globalData.breakdown.imputable.percentage.toFixed(1)}% du CA total
                      </p>
                    </div>
                    <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-yellow-900">Mois non imputables</h3>
                        <span className="text-sm text-yellow-700 bg-yellow-200 px-2 py-1 rounded">
                          {globalData.breakdown.nonImputable.count} mois
                        </span>
                      </div>
                      <p className="text-2xl font-bold text-yellow-700">
                        {formatCurrency(globalData.breakdown.nonImputable.totalCA)}
                      </p>
                      <p className="text-sm text-yellow-600 mt-1">
                        {globalData.breakdown.nonImputable.percentage.toFixed(1)}% du CA total
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Tableau détaillé avec breakdown */}
              <Card>
                <CardHeader>
                  <CardTitle>CA global par employé</CardTitle>
                  <CardDescription>
                    Vue complète incluant mois imputables et non imputables
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="border-b">
                        <tr className="text-left">
                          <th className="pb-3 font-semibold">Employé</th>
                          <th className="pb-3 font-semibold text-right">CA Total</th>
                          <th className="pb-3 font-semibold text-right">CA Imputable</th>
                          <th className="pb-3 font-semibold text-right">CA Non imputable</th>
                        </tr>
                      </thead>
                      <tbody>
                        {globalData.employees.map((emp, index) => (
                          <tr key={emp.employeeId} className="border-b last:border-0">
                            <td className="py-3 flex items-center gap-2">
                              <div
                                className="w-4 h-4 rounded"
                                style={{ backgroundColor: COLORS[index % COLORS.length] }}
                              />
                              <span className="font-medium">{emp.employeeName}</span>
                            </td>
                            <td className="py-3 text-right font-bold">
                              {formatCurrency(emp.totalCA)}
                            </td>
                            <td className="py-3 text-right text-green-600">
                              {formatCurrency(emp.imputableCA)}
                            </td>
                            <td className="py-3 text-right text-yellow-600">
                              {formatCurrency(emp.nonImputableCA)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Statistiques par employé (mois non imputables exclus) */}
          <div className="space-y-6">
            <div className="border-b pb-3">
              <h2 className="text-2xl font-bold">👥 Statistiques par employé</h2>
              <p className="text-sm text-gray-600 mt-1">
                Basé uniquement sur les mois imputables (mois non imputables exclus des calculs individuels)
              </p>
            </div>
          {/* Résumé global */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardDescription>CA Total</CardDescription>
                <CardTitle className="text-3xl text-blue-600">
                  {formatCurrency(totalCA)}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardDescription>Nombre d'employés</CardDescription>
                <CardTitle className="text-3xl text-green-600">
                  {caData.filter(e => e.isActive).length}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardDescription>CA Moyen par employé</CardDescription>
                <CardTitle className="text-3xl text-purple-600">
                  {formatCurrency(totalCA / caData.length)}
                </CardTitle>
              </CardHeader>
            </Card>
          </div>

          {/* Graphique camembert */}
          <Card>
            <CardHeader>
              <CardTitle>Répartition du CA par employé</CardTitle>
              <CardDescription>
                Basé uniquement sur les mois imputables (mois non imputables exclus)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="w-full h-96">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percentage }) => `${name} (${percentage}%)`}
                      outerRadius={120}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Tableau détaillé */}
          <Card>
            <CardHeader>
              <CardTitle>Détail par employé</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="border-b">
                    <tr className="text-left">
                      <th className="pb-3 font-semibold">Employé</th>
                      <th className="pb-3 font-semibold">Statut</th>
                      <th className="pb-3 font-semibold text-right">CA Total</th>
                      <th className="pb-3 font-semibold text-right">% du Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {caData.map((emp, index) => (
                      <tr key={emp.employeeId} className="border-b last:border-0">
                        <td className="py-3 flex items-center gap-2">
                          <div
                            className="w-4 h-4 rounded"
                            style={{ backgroundColor: COLORS[index % COLORS.length] }}
                          />
                          <span className="font-medium">{emp.employeeName}</span>
                        </td>
                        <td className="py-3">
                          {emp.isActive ? (
                            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                              Actif
                            </span>
                          ) : (
                            <span className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded">
                              Inactif
                            </span>
                          )}
                        </td>
                        <td className="py-3 text-right font-semibold">
                          {formatCurrency(emp.totalCA)}
                        </td>
                        <td className="py-3 text-right text-gray-600">
                          {totalCA > 0 ? ((emp.totalCA / totalCA) * 100).toFixed(1) : '0'}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
          </div>
        </>
      )}
    </div>
  )
}
