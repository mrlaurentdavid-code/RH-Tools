'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function SettingsPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)

  const [emailRecipient, setEmailRecipient] = useState('')
  const [emailSubject, setEmailSubject] = useState('')
  const [emailBody, setEmailBody] = useState('')

  useEffect(() => {
    fetchSettings()
  }, [])

  async function fetchSettings() {
    try {
      const response = await fetch('/api/settings')
      if (!response.ok) throw new Error('Erreur')

      const data = await response.json()
      setEmailRecipient(data.email_default_recipient || '')
      setEmailSubject(data.email_subject_template || '')
      setEmailBody(data.email_body_template || '')
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  async function saveSetting(key: string, value: string) {
    const response = await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, value }),
    })

    if (!response.ok) throw new Error('Erreur de sauvegarde')
  }

  async function handleSave() {
    setSaving(true)
    setSuccess(false)

    try {
      await Promise.all([
        saveSetting('email_default_recipient', emailRecipient),
        saveSetting('email_subject_template', emailSubject),
        saveSetting('email_body_template', emailBody),
      ])

      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      alert('Erreur lors de la sauvegarde')
    } finally {
      setSaving(false)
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
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Paramètres</h1>
        <p className="text-gray-600 mt-1">
          Configuration de l'application
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Template d'email</CardTitle>
          <CardDescription>
            Personnalisez le modèle d'email utilisé pour l'envoi des déclarations de salaires
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <Label htmlFor="emailRecipient">Destinataire par défaut</Label>
            <Input
              id="emailRecipient"
              type="email"
              value={emailRecipient}
              onChange={(e) => setEmailRecipient(e.target.value)}
              placeholder="compta@apex-horizon.com"
              className="mt-2"
            />
            <p className="text-sm text-gray-500 mt-1">
              Adresse email par défaut pour l'envoi des rapports
            </p>
          </div>

          <div>
            <Label htmlFor="emailSubject">Objet de l'email</Label>
            <Input
              id="emailSubject"
              type="text"
              value={emailSubject}
              onChange={(e) => setEmailSubject(e.target.value)}
              placeholder="Déclarations de salaires - {month} {year}"
              className="mt-2"
            />
            <p className="text-sm text-gray-500 mt-1">
              Variables disponibles : <code className="bg-gray-100 px-1 rounded">{'{month}'}</code>, <code className="bg-gray-100 px-1 rounded">{'{year}'}</code>
            </p>
          </div>

          <div>
            <Label htmlFor="emailBody">Corps du message</Label>
            <textarea
              id="emailBody"
              value={emailBody}
              onChange={(e) => setEmailBody(e.target.value)}
              rows={12}
              className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary font-mono text-sm"
              placeholder="Bonjour,&#10;&#10;Veuillez trouver ci-dessous..."
            />
            <p className="text-sm text-gray-500 mt-1">
              Variables disponibles :
              <code className="bg-gray-100 px-1 rounded mx-1">{'{month}'}</code>
              <code className="bg-gray-100 px-1 rounded mx-1">{'{year}'}</code>
              <code className="bg-gray-100 px-1 rounded mx-1">{'{startDate}'}</code>
              <code className="bg-gray-100 px-1 rounded mx-1">{'{endDate}'}</code>
              <code className="bg-gray-100 px-1 rounded mx-1">{'{declarations}'}</code>
            </p>
          </div>

          <div className="flex items-center gap-3 pt-4">
            <Button onClick={handleSave} disabled={saving}>
              {saving ? 'Sauvegarde...' : 'Enregistrer les modifications'}
            </Button>
            {success && (
              <span className="text-sm text-green-600 font-medium">
                ✓ Modifications enregistrées
              </span>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Aperçu des variables</CardTitle>
          <CardDescription>
            Exemples de remplacement des variables
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="bg-gray-50 p-4 rounded-lg space-y-2 text-sm font-mono">
            <div><code className="text-blue-600">{'{month}'}</code> → octobre</div>
            <div><code className="text-blue-600">{'{year}'}</code> → 2025</div>
            <div><code className="text-blue-600">{'{startDate}'}</code> → 01/10/2025</div>
            <div><code className="text-blue-600">{'{endDate}'}</code> → 31/10/2025</div>
            <div><code className="text-blue-600">{'{declarations}'}</code> → [Liste complète des déclarations]</div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
