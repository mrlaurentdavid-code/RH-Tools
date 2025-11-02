'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Employee } from '@/types/employee'

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchEmployees()
  }, [])

  async function fetchEmployees() {
    try {
      const response = await fetch('/api/employees')
      if (!response.ok) throw new Error('Erreur lors du chargement')

      const data = await response.json()
      setEmployees(data)
    } catch (err) {
      setError('Erreur lors du chargement des employés')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Êtes-vous sûr de vouloir désactiver ${name} ?`)) return

    try {
      const response = await fetch(`/api/employees/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) throw new Error('Erreur lors de la suppression')

      // Refresh list
      fetchEmployees()
    } catch (err) {
      alert('Erreur lors de la suppression')
      console.error(err)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">Chargement...</p>
      </div>
    )
  }

  const activeEmployees = employees.filter(emp => emp.isActive)
  const formerEmployees = employees.filter(emp => !emp.isActive)

  const EmployeeCard = ({ employee, isFormer = false }: { employee: Employee, isFormer?: boolean }) => (
    <Card key={employee.id} className={isFormer ? 'opacity-70 border-gray-300' : ''}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {employee.firstName} {employee.lastName}
          {isFormer && (
            <span className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded">
              Inactif
            </span>
          )}
        </CardTitle>
        <CardDescription>
          Planity: {employee.planityName}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-sm text-gray-600">Salaire de base</p>
          <p className="text-lg font-semibold">
            {employee.baseSalary.toFixed(2)}€
          </p>
        </div>

        <div>
          <p className="text-sm text-gray-600">Commission produits</p>
          <p className="text-lg font-semibold">
            {(employee.productCommissionRate * 100).toFixed(0)}%
          </p>
        </div>

        <div className="flex gap-2">
          <Link href={`/dashboard/employees/${employee.id}`} className="flex-1">
            <Button variant="outline" className="w-full">
              Voir
            </Button>
          </Link>
          {!isFormer && (
            <Button
              variant="destructive"
              onClick={() =>
                handleDelete(
                  employee.id,
                  `${employee.firstName} ${employee.lastName}`
                )
              }
            >
              Désactiver
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Employés</h1>
          <p className="text-gray-600 mt-1">
            Gérer les employés et leurs règles de commission
          </p>
        </div>
        <Link href="/dashboard/employees/new">
          <Button>Nouvel employé</Button>
        </Link>
      </div>

      {error && (
        <div className="p-4 bg-danger/10 text-danger rounded-lg">
          {error}
        </div>
      )}

      {employees.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-gray-500 text-center mb-4">
              Aucun employé enregistré
            </p>
            <Link href="/dashboard/employees/new">
              <Button>Créer le premier employé</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Employés actifs */}
          {activeEmployees.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-bold">Employés actifs</h2>
                <span className="text-sm bg-green-100 text-green-700 px-3 py-1 rounded-full">
                  {activeEmployees.length}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {activeEmployees.map((employee) => (
                  <EmployeeCard key={employee.id} employee={employee} />
                ))}
              </div>
            </div>
          )}

          {/* Anciens employés */}
          {formerEmployees.length > 0 && (
            <div className="space-y-4 mt-8">
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-bold text-gray-600">Anciens employés</h2>
                <span className="text-sm bg-gray-200 text-gray-700 px-3 py-1 rounded-full">
                  {formerEmployees.length}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {formerEmployees.map((employee) => (
                  <EmployeeCard key={employee.id} employee={employee} isFormer={true} />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
