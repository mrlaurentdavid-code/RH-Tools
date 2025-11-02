'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatPeriod, formatCurrency } from '@/lib/format'

interface Report {
  id: string
  period: string
  startDate: string
  endDate: string
  generatedAt: string
  excelFileName: string
  employees: Array<{
    employee: {
      firstName: string
      lastName: string
    }
  }>
  stats?: {
    totalCA: number
    totalCommissions: number
    totalTips: number
  }
}

type SortBy = 'date' | 'period' | 'ca'
type SortOrder = 'asc' | 'desc'

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([])
  const [filteredReports, setFilteredReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)
  const [sortBy, setSortBy] = useState<SortBy>('period')
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc')

  useEffect(() => {
    fetchReports()
  }, [])

  useEffect(() => {
    sortReports()
  }, [reports, sortBy, sortOrder])

  async function fetchReports() {
    try {
      const response = await fetch('/api/reports')
      if (!response.ok) throw new Error('Erreur')

      const data = await response.json()
      setReports(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  function sortReports() {
    const sorted = [...reports].sort((a, b) => {
      let comparison = 0

      switch (sortBy) {
        case 'date':
          comparison = new Date(a.generatedAt).getTime() - new Date(b.generatedAt).getTime()
          break
        case 'period':
          comparison = a.period.localeCompare(b.period)
          break
        case 'ca':
          comparison = (a.stats?.totalCA || 0) - (b.stats?.totalCA || 0)
          break
      }

      return sortOrder === 'asc' ? comparison : -comparison
    })

    setFilteredReports(sorted)
  }


  async function handleDelete(id: string, period: string) {
    if (!confirm(`Supprimer le rapport de ${formatPeriod(period)} ?`)) return

    try {
      const response = await fetch(`/api/reports/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) throw new Error('Erreur')

      fetchReports()
    } catch (err) {
      alert('Erreur lors de la suppression')
    }
  }

  function toggleSort(newSortBy: SortBy) {
    if (sortBy === newSortBy) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(newSortBy)
      setSortOrder('desc')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">Chargement...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Rapports</h1>
          <p className="text-gray-600 mt-1">
            Historique des déclarations de salaires générées
          </p>
        </div>
        <Link href="/dashboard/generate">
          <Button>Nouveau rapport</Button>
        </Link>
      </div>

      {reports.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-gray-500 text-center mb-4">
              Aucun rapport généré
            </p>
            <Link href="/dashboard/generate">
              <Button>Générer le premier rapport</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Filtres */}
          <Card>
            <CardHeader>
              <CardTitle>Tri et filtres</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Button
                  variant={sortBy === 'date' ? 'default' : 'outline'}
                  onClick={() => toggleSort('date')}
                  size="sm"
                >
                  Date d'upload {sortBy === 'date' && (sortOrder === 'asc' ? '↑' : '↓')}
                </Button>
                <Button
                  variant={sortBy === 'period' ? 'default' : 'outline'}
                  onClick={() => toggleSort('period')}
                  size="sm"
                >
                  Période {sortBy === 'period' && (sortOrder === 'asc' ? '↑' : '↓')}
                </Button>
                <Button
                  variant={sortBy === 'ca' ? 'default' : 'outline'}
                  onClick={() => toggleSort('ca')}
                  size="sm"
                >
                  CA Total {sortBy === 'ca' && (sortOrder === 'asc' ? '↑' : '↓')}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Liste des rapports */}
          <div className="space-y-4">
            {filteredReports.map((report) => (
              <Card key={report.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle>Période: {formatPeriod(report.period)}</CardTitle>
                      <CardDescription className="mt-2">
                        {new Date(report.startDate).toLocaleDateString('fr-FR')} -{' '}
                        {new Date(report.endDate).toLocaleDateString('fr-FR')}
                      </CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Link href={`/dashboard/generate/review/${report.id}`}>
                        <Button variant="outline" size="sm">
                          Voir
                        </Button>
                      </Link>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(report.id, report.period)}
                      >
                        Supprimer
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Généré le</p>
                      <p className="font-semibold">
                        {new Date(report.generatedAt).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600">Employés</p>
                      <p className="font-semibold">{report.employees.length}</p>
                    </div>
                    {report.stats && (
                      <>
                        <div>
                          <p className="text-gray-600">CA Total</p>
                          <p className="font-semibold text-blue-600">
                            {formatCurrency(report.stats.totalCA)}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-600">Commissions</p>
                          <p className="font-semibold text-green-600">
                            {formatCurrency(report.stats.totalCommissions)}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-600">Pourboires</p>
                          <p className="font-semibold text-purple-600">
                            {formatCurrency(report.stats.totalTips)}
                          </p>
                        </div>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
