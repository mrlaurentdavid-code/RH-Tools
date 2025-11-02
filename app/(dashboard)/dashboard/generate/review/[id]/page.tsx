'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formatPeriod, formatCurrency } from '@/lib/format'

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
  workDays: number
  isPartialMonth: boolean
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
  const [showEmailModal, setShowEmailModal] = useState(false)
  const [emailTo, setEmailTo] = useState('compta@apex-horizon.com')
  const [emailSubject, setEmailSubject] = useState('')
  const [emailBody, setEmailBody] = useState('')
  const [emailSettings, setEmailSettings] = useState({
    email_default_recipient: 'compta@apex-horizon.com',
    email_subject_template: 'Déclarations de salaires - {month} {year}',
    email_body_template: 'Bonjour,\n\nVeuillez trouver ci-dessous les déclarations de salaires pour la période du {startDate} au {endDate} :\n\n{declarations}\n\nCordialement,\nApex Horizon'
  })

  useEffect(() => {
    fetchReport()
    fetchSettings()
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

  async function fetchSettings() {
    try {
      const response = await fetch('/api/settings')
      if (!response.ok) throw new Error('Erreur')

      const data = await response.json()
      setEmailSettings({
        email_default_recipient: data.email_default_recipient || 'compta@apex-horizon.com',
        email_subject_template: data.email_subject_template || 'Déclarations de salaires - {month} {year}',
        email_body_template: data.email_body_template || 'Bonjour,\n\nVeuillez trouver ci-dessous les déclarations de salaires pour la période du {startDate} au {endDate} :\n\n{declarations}\n\nCordialement,\nApex Horizon'
      })
    } catch (err) {
      console.error(err)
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

  async function togglePartialMonth(empId: string, currentStatus: boolean) {
    try {
      const response = await fetch(`/api/reports/employees/${empId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPartialMonth: !currentStatus }),
      })

      if (!response.ok) throw new Error('Erreur')

      // Rafraîchir les données
      fetchReport()
    } catch (err) {
      alert('Erreur lors de la mise à jour')
      console.error(err)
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

  function openEmailModal() {
    if (!report) return

    const periodStart = new Date(report.startDate)
    const month = periodStart.toLocaleDateString('fr-FR', { month: 'long' })
    const year = periodStart.getFullYear().toString()
    const startDate = new Date(report.startDate).toLocaleDateString('fr-FR')
    const endDate = new Date(report.endDate).toLocaleDateString('fr-FR')
    const declarations = report.employees.map(e =>
      `${e.employee.firstName} ${e.employee.lastName}:\n${e.generatedText}`
    ).join('\n\n---\n\n')

    // Remplacer les variables dans le sujet
    const subject = emailSettings.email_subject_template
      .replace(/{month}/g, month)
      .replace(/{year}/g, year)

    // Remplacer les variables dans le corps
    const body = emailSettings.email_body_template
      .replace(/{month}/g, month)
      .replace(/{year}/g, year)
      .replace(/{startDate}/g, startDate)
      .replace(/{endDate}/g, endDate)
      .replace(/{declarations}/g, declarations)

    setEmailTo(emailSettings.email_default_recipient)
    setEmailSubject(subject)
    setEmailBody(body)
    setShowEmailModal(true)
  }

  function sendEmail() {
    const mailtoLink = `mailto:${encodeURIComponent(emailTo)}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`
    window.location.href = mailtoLink
    setShowEmailModal(false)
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
            Période: {formatPeriod(report.period)}
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => router.push('/dashboard/reports')}>
            Voir tous les rapports
          </Button>
          <Button variant="outline" onClick={copyAll}>Copier tout</Button>
          <Button onClick={openEmailModal}>
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            Envoyer par email
          </Button>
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

              {/* Mois non imputable */}
              <div className="mt-4 border-t pt-4">
                {emp.workDays < 15 && !emp.isPartialMonth && (
                  <div className="mb-3 p-3 bg-yellow-50 border border-yellow-200 rounded-md flex items-start gap-2">
                    <svg className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-yellow-800">Attention: Mois non imputable détecté</p>
                      <p className="text-xs text-yellow-700 mt-1">
                        Seulement {emp.workDays} jour{emp.workDays > 1 ? 's' : ''} travaillé{emp.workDays > 1 ? 's' : ''}.
                        Ce mois faussera les statistiques de l'employé. Marquez-le comme "Mois non imputable" pour l'exclure de ses calculs personnels.
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={emp.isPartialMonth}
                      onChange={() => togglePartialMonth(emp.id, emp.isPartialMonth)}
                      className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary cursor-pointer"
                    />
                    <span className="text-sm">
                      Mois non imputable (exclu des stats de l'employé)
                    </span>
                  </label>
                  {emp.isPartialMonth && (
                    <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded">
                      ✓ Exclu des statistiques de l'employé
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Jours travaillés: {emp.workDays}
                </p>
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

      {/* Modal Email */}
      {showEmailModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Envoyer par email</CardTitle>
                <button
                  onClick={() => setShowEmailModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <CardDescription>
                Vérifiez et modifiez les informations avant d'ouvrir votre client email
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="emailTo">Destinataire</Label>
                <Input
                  id="emailTo"
                  type="email"
                  value={emailTo}
                  onChange={(e) => setEmailTo(e.target.value)}
                  placeholder="email@exemple.com"
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="emailSubject">Objet</Label>
                <Input
                  id="emailSubject"
                  type="text"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  placeholder="Objet de l'email"
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="emailBody">Message</Label>
                <textarea
                  id="emailBody"
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                  rows={15}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary font-mono text-sm"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button variant="outline" onClick={() => setShowEmailModal(false)} className="flex-1">
                  Annuler
                </Button>
                <Button onClick={sendEmail} className="flex-1">
                  Ouvrir dans mon client email
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
