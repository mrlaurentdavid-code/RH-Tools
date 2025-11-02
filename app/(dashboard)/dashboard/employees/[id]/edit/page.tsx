'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Employee, CommissionRule } from '@/types/employee'

export default function EditEmployeePage() {
  const router = useRouter()
  const params = useParams()
  const employeeId = params.id as string

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [employee, setEmployee] = useState<Employee | null>(null)
  const [rules, setRules] = useState<CommissionRule[]>([])

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    planityName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    hireDate: '',
    baseSalary: '',
    productCommissionRate: '',
    workingDays: [] as string[],
  })

  useEffect(() => {
    fetchEmployee()
  }, [employeeId])

  async function fetchEmployee() {
    try {
      const response = await fetch(`/api/employees/${employeeId}`)
      if (!response.ok) throw new Error('Erreur')

      const data = await response.json()
      setEmployee(data)
      setRules(data.commissionRules || [])
      setFormData({
        firstName: data.firstName,
        lastName: data.lastName,
        planityName: data.planityName,
        email: data.email || '',
        phone: data.phone || '',
        dateOfBirth: data.dateOfBirth ? data.dateOfBirth.split('T')[0] : '',
        hireDate: data.hireDate ? data.hireDate.split('T')[0] : '',
        baseSalary: data.baseSalary.toString(),
        productCommissionRate: data.productCommissionRate.toString(),
        workingDays: data.workingDays ? data.workingDays.split(',') : [],
      })
    } catch (err) {
      setError('Erreur lors du chargement')
    } finally {
      setLoading(false)
    }
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  function handleWorkingDayToggle(day: string) {
    setFormData(prev => ({
      ...prev,
      workingDays: prev.workingDays.includes(day)
        ? prev.workingDays.filter(d => d !== day)
        : [...prev.workingDays, day]
    }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSaving(true)

    try {
      const payload: any = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        planityName: formData.planityName,
        baseSalary: parseFloat(formData.baseSalary),
        productCommissionRate: parseFloat(formData.productCommissionRate),
        workingDays: formData.workingDays.join(','),
      }

      // Only include optional fields if they have values
      if (formData.email) payload.email = formData.email
      if (formData.phone) payload.phone = formData.phone
      if (formData.dateOfBirth) payload.dateOfBirth = new Date(formData.dateOfBirth).toISOString()
      if (formData.hireDate) payload.hireDate = new Date(formData.hireDate).toISOString()

      const response = await fetch(`/api/employees/${employeeId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Erreur')
      }

      router.push('/dashboard/employees')
      router.refresh()
    } catch (err: any) {
      setError(err.message)
      setSaving(false)
    }
  }

  async function handleRuleChange(ruleId: string, field: 'minAmount' | 'commission', value: string) {
    const updatedRules = rules.map(rule =>
      rule.id === ruleId ? { ...rule, [field]: parseFloat(value) } : rule
    )
    setRules(updatedRules)
  }

  async function saveRule(rule: CommissionRule) {
    try {
      await fetch('/api/commission-rules', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: rule.id,
          minAmount: rule.minAmount,
          commission: rule.commission,
        }),
      })
    } catch (err) {
      alert('Erreur lors de la sauvegarde de la règle')
    }
  }

  async function addRule() {
    try {
      const response = await fetch('/api/commission-rules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeId,
          minAmount: 0,
          commission: 0,
        }),
      })

      if (response.ok) {
        fetchEmployee()
      }
    } catch (err) {
      alert('Erreur lors de l\'ajout de la règle')
    }
  }

  async function deleteRule(ruleId: string) {
    if (!confirm('Supprimer cette règle ?')) return

    try {
      const response = await fetch(`/api/commission-rules?id=${ruleId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        setRules(rules.filter(r => r.id !== ruleId))
      }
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

  if (!employee) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Employé non trouvé</p>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Modifier l'employé</h1>
        <p className="text-gray-600 mt-1">
          {employee.firstName} {employee.lastName}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Informations de base</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">Prénom</Label>
                <Input
                  id="firstName"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                  disabled={saving}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="lastName">Nom</Label>
                <Input
                  id="lastName"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  required
                  disabled={saving}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="planityName">Nom Planity</Label>
              <Input
                id="planityName"
                name="planityName"
                value={formData.planityName}
                onChange={handleChange}
                required
                disabled={saving}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={saving}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Téléphone</Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  disabled={saving}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="dateOfBirth">Date de naissance</Label>
                <Input
                  id="dateOfBirth"
                  name="dateOfBirth"
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={handleChange}
                  disabled={saving}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="hireDate">Date d'embauche</Label>
                <Input
                  id="hireDate"
                  name="hireDate"
                  type="date"
                  value={formData.hireDate}
                  onChange={handleChange}
                  disabled={saving}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="baseSalary">Salaire de base (€)</Label>
              <Input
                id="baseSalary"
                name="baseSalary"
                type="number"
                step="0.01"
                value={formData.baseSalary}
                onChange={handleChange}
                required
                disabled={saving}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="productCommissionRate">Taux commission produits</Label>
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
                disabled={saving}
              />
            </div>

            <div className="space-y-2">
              <Label>Jours de travail</Label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { value: 'monday', label: 'Lundi' },
                  { value: 'tuesday', label: 'Mardi' },
                  { value: 'wednesday', label: 'Mercredi' },
                  { value: 'thursday', label: 'Jeudi' },
                  { value: 'friday', label: 'Vendredi' },
                  { value: 'saturday', label: 'Samedi' },
                ].map((day) => (
                  <label key={day.value} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.workingDays.includes(day.value)}
                      onChange={() => handleWorkingDayToggle(day.value)}
                      disabled={saving}
                      className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm">{day.label}</span>
                  </label>
                ))}
              </div>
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
                disabled={saving}
              >
                Annuler
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Enregistrement...' : 'Enregistrer'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Règles de commission</CardTitle>
              <CardDescription>Paliers de CA et primes associées</CardDescription>
            </div>
            <Button onClick={addRule} size="sm">
              Ajouter une règle
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {rules.map((rule) => (
              <div key={rule.id} className="flex gap-4 items-center">
                <div className="flex-1">
                  <Label className="text-xs text-gray-500">CA minimum (€)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={rule.minAmount}
                    onChange={(e) => handleRuleChange(rule.id, 'minAmount', e.target.value)}
                    onBlur={() => saveRule(rule)}
                  />
                </div>
                <div className="flex-1">
                  <Label className="text-xs text-gray-500">Prime (€)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={rule.commission}
                    onChange={(e) => handleRuleChange(rule.id, 'commission', e.target.value)}
                    onBlur={() => saveRule(rule)}
                  />
                </div>
                <Button
                  variant="destructive"
                  size="icon"
                  onClick={() => deleteRule(rule.id)}
                  className="mt-5"
                >
                  ×
                </Button>
              </div>
            ))}

            {rules.length === 0 && (
              <p className="text-gray-500 text-center py-4">
                Aucune règle de commission
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
