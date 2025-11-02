'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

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
}

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchReports()
  }, [])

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

  async function handleDelete(id: string, period: string) {
    if (!confirm(`Supprimer le rapport de ${period} ?`)) return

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
        <div className="space-y-4">
          {reports.map((report) => (
            <Card key={report.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle>Période: {report.period}</CardTitle>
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
                <div className="grid grid-cols-3 gap-4 text-sm">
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
                  <div>
                    <p className="text-gray-600">Fichier</p>
                    <p className="font-semibold text-xs truncate">
                      {report.excelFileName}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
