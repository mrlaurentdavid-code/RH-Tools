'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function NewEmployeePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    planityName: '',
    baseSalary: '',
    productCommissionRate: '0.20',
  })

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch('/api/employees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          planityName: formData.planityName,
          baseSalary: parseFloat(formData.baseSalary),
          productCommissionRate: parseFloat(formData.productCommissionRate),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Erreur lors de la création')
        setLoading(false)
        return
      }

      // Redirect to employees list
      router.push('/dashboard/employees')
      router.refresh()
    } catch (err) {
      setError('Erreur lors de la création')
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Nouvel employé</h1>
        <p className="text-gray-600 mt-1">
          Créer un nouvel employé avec ses informations de base
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Informations de l'employé</CardTitle>
          <CardDescription>
            Les règles de commission par défaut seront créées automatiquement
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">Prénom *</Label>
                <Input
                  id="firstName"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                  disabled={loading}
                  placeholder="Kael"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="lastName">Nom *</Label>
                <Input
                  id="lastName"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  required
                  disabled={loading}
                  placeholder="Zagagnoni"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="planityName">Nom Planity *</Label>
              <Input
                id="planityName"
                name="planityName"
                value={formData.planityName}
                onChange={handleChange}
                required
                disabled={loading}
                placeholder="Kael"
              />
              <p className="text-xs text-gray-500">
                Le nom utilisé dans l'export Excel Planity
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="baseSalary">Salaire de base (€) *</Label>
              <Input
                id="baseSalary"
                name="baseSalary"
                type="number"
                step="0.01"
                min="0"
                value={formData.baseSalary}
                onChange={handleChange}
                required
                disabled={loading}
                placeholder="2500"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="productCommissionRate">Taux de commission produits *</Label>
              <Input
                id="productCommissionRate"
                name="productCommissionRate"
                type="number"
                step="0.01"
                min="0"
                max="1"
                value={formData.productCommissionRate}
                onChange={handleChange}
                required
                disabled={loading}
                placeholder="0.20"
              />
              <p className="text-xs text-gray-500">
                Valeur décimale (0.20 = 20%)
              </p>
            </div>

            {error && (
              <div className="p-3 text-sm text-danger bg-danger/10 rounded-lg">
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
                disabled={loading}
              >
                Annuler
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? 'Création...' : 'Créer l\'employé'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Règles de commission par défaut</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">CA ≥ 6000€</span>
              <span className="font-semibold">100€</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">CA ≥ 7500€</span>
              <span className="font-semibold">350€</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">CA ≥ 8500€</span>
              <span className="font-semibold">650€</span>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-4">
            Ces règles pourront être modifiées après la création
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
