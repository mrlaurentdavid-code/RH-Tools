'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface ReportEmployee {
  id: string
  employeeId: string
  employee: {
    firstName: string
    lastName: string
  }
  caPrestationsTTC: number
  caProductsTTC: number
  caTotal: number
  commissionCA: number
  commissionProducts: number
  tips: number
  leaves: string
  generatedText: string
}

interface Report {
  id: string
  period: string
  startDate: string
  endDate: string
  employees: ReportEmployee[]
}

export default function ReviewReportPage() {
  const params = useParams()
  const router = useRouter()
  const reportId = params.id as string

  const [report, setReport] = useState<Report | null>(null)
  const [loading, setLoading] = useState(true)
  const [copying, setCopying] = useState<string | null>(null)

  useEffect(() => {
    fetchReport()
  }, [reportId])

  async function fetchReport() {
    try {
      const response = await fetch(`/api/reports/${reportId}`)
      if (!response.ok) throw new Error('Erreur')

      const data = await response.json()
      setReport(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  async function copyToClipboard(text: string, employeeId: string) {
    try {
      await navigator.clipboard.writeText(text)
      setCopying(employeeId)
      setTimeout(() => setCopying(null), 2000)
    } catch (err) {
      alert('Erreur lors de la copie')
    }
  }

  async function copyAll() {
    if (!report) return

    const allTexts = report.employees
      .map(e => `${e.employee.firstName} ${e.employee.lastName}:\n${e.generatedText}`)
      .join('\n\n---\n\n')

    try {
      await navigator.clipboard.writeText(allTexts)
      alert('Toutes les déclarations copiées !')
    } catch (err) {
      alert('Erreur lors de la copie')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">Chargement...</p>
      </div>
    )
  }

  if (!report) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Rapport non trouvé</p>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Rapport généré</h1>
          <p className="text-gray-600 mt-1">
            Période: {new Date(report.startDate).toLocaleDateString('fr-FR')} -{' '}
            {new Date(report.endDate).toLocaleDateString('fr-FR')}
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => router.push('/dashboard/reports')}>
            Voir tous les rapports
          </Button>
          <Button onClick={copyAll}>Copier tout</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {report.employees.map((emp) => (
          <Card key={emp.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle>
                    {emp.employee.firstName} {emp.employee.lastName}
                  </CardTitle>
                  <CardDescription className="mt-2">
                    CA Total: {emp.caTotal.toFixed(2)}€ | Prime CA: {emp.commissionCA}€ | Prime
                    Produits: {emp.commissionProducts.toFixed(2)}€ | Pourboires: {emp.tips}€
                  </CardDescription>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(emp.generatedText, emp.id)}
                >
                  {copying === emp.id ? '✓ Copié' : 'Copier'}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-50 p-4 rounded-lg">
                <pre className="whitespace-pre-wrap text-sm font-mono">
                  {emp.generatedText}
                </pre>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-gray-600">CA Prestations</p>
                  <p className="font-semibold">{emp.caPrestationsTTC.toFixed(2)}€</p>
                </div>
                <div>
                  <p className="text-gray-600">CA Produits</p>
                  <p className="font-semibold">{emp.caProductsTTC.toFixed(2)}€</p>
                </div>
                <div>
                  <p className="text-gray-600">Congés</p>
                  <p className="font-semibold">{emp.leaves}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {report.employees.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center text-gray-500">
            Aucun employé dans ce rapport
          </CardContent>
        </Card>
      )}
    </div>
  )
}
