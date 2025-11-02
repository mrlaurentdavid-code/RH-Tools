'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface LeaveRequest {
  id: string
  employeeFirstName: string
  employeeLastName: string
  employeeEmail: string
  startDate: string
  endDate: string
  type: string
  reason?: string
  status: string
  createdAt: string
  employee?: {
    id: string
    firstName: string
    lastName: string
    planityName: string
  }
}

export default function LeavesPage() {
  const [requests, setRequests] = useState<LeaveRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [filter, setFilter] = useState('pending')
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null)
  const [rejectionReason, setRejectionReason] = useState('')
  const [actionInProgress, setActionInProgress] = useState<string | null>(null)

  useEffect(() => {
    fetchRequests()
  }, [filter])

  async function fetchRequests() {
    try {
      const response = await fetch(`/api/leave-requests?status=${filter}`)
      if (!response.ok) throw new Error('Erreur')

      const data = await response.json()
      setRequests(data)
    } catch (err) {
      console.error(err)
      alert('Erreur lors de la récupération des demandes')
    } finally {
      setLoading(false)
    }
  }

  async function handleSync() {
    setSyncing(true)
    try {
      const response = await fetch('/api/leave-requests/sync', {
        method: 'POST',
      })

      if (!response.ok) throw new Error('Erreur de synchronisation')

      const result = await response.json()

      let message = `Synchronisation réussie !\n${result.imported} nouvelle(s) demande(s) importée(s)\n${result.errors} erreur(s)`

      // Ajouter les détails des erreurs si présents
      if (result.errorDetails && result.errorDetails.length > 0) {
        message += '\n\nDétails des erreurs :\n' + result.errorDetails.join('\n')
      }

      alert(message)

      if (result.imported > 0) {
        fetchRequests()
      }
    } catch (err) {
      console.error(err)
      alert('Erreur lors de la synchronisation')
    } finally {
      setSyncing(false)
    }
  }

  async function handleApprove(requestId: string) {
    if (!confirm('Êtes-vous sûr de vouloir approuver cette demande ?')) return

    setActionInProgress(requestId)
    try {
      const response = await fetch(`/api/leave-requests/${requestId}/approve`, {
        method: 'POST',
      })

      if (!response.ok) throw new Error('Erreur')

      alert('Demande approuvée avec succès ! Un email a été envoyé à l\'employé.')
      fetchRequests()
    } catch (err) {
      console.error(err)
      alert('Erreur lors de l\'approbation')
    } finally {
      setActionInProgress(null)
    }
  }

  function openRejectModal(request: LeaveRequest) {
    setSelectedRequest(request)
    setRejectionReason('')
    setShowRejectModal(true)
  }

  async function handleReject() {
    if (!selectedRequest) return

    setActionInProgress(selectedRequest.id)
    try {
      const response = await fetch(`/api/leave-requests/${selectedRequest.id}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rejectionReason }),
      })

      if (!response.ok) throw new Error('Erreur')

      alert('Demande rejetée. Un email a été envoyé à l\'employé.')
      setShowRejectModal(false)
      fetchRequests()
    } catch (err) {
      console.error(err)
      alert('Erreur lors du rejet')
    } finally {
      setActionInProgress(null)
    }
  }

  function getStatusBadge(status: string) {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
    }

    const labels = {
      pending: 'En attente',
      approved: 'Approuvée',
      rejected: 'Rejetée',
    }

    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${colors[status as keyof typeof colors]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    )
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
          <h1 className="text-3xl font-bold">Gestion des congés</h1>
          <p className="text-gray-600 mt-1">
            Synchronisez et approuvez les demandes de congés
          </p>
        </div>
        <Button onClick={handleSync} disabled={syncing}>
          {syncing ? 'Synchronisation...' : 'Synchroniser Google Sheets'}
        </Button>
      </div>

      {/* Filtres */}
      <div className="flex gap-2">
        <Button
          variant={filter === 'pending' ? 'default' : 'outline'}
          onClick={() => setFilter('pending')}
        >
          En attente
        </Button>
        <Button
          variant={filter === 'approved' ? 'default' : 'outline'}
          onClick={() => setFilter('approved')}
        >
          Approuvées
        </Button>
        <Button
          variant={filter === 'rejected' ? 'default' : 'outline'}
          onClick={() => setFilter('rejected')}
        >
          Rejetées
        </Button>
        <Button
          variant={filter === 'all' ? 'default' : 'outline'}
          onClick={() => setFilter('all')}
        >
          Toutes
        </Button>
      </div>

      {/* Liste des demandes */}
      <div className="grid grid-cols-1 gap-4">
        {requests.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-gray-500">
              Aucune demande de congé
            </CardContent>
          </Card>
        ) : (
          requests.map((request) => (
            <Card key={request.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle>
                      {request.employeeFirstName} {request.employeeLastName}
                      {request.employee && (
                        <span className="ml-2 text-sm text-gray-500">
                          ({request.employee.planityName})
                        </span>
                      )}
                    </CardTitle>
                    <CardDescription>{request.employeeEmail}</CardDescription>
                  </div>
                  {getStatusBadge(request.status)}
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Type</p>
                    <p className="font-semibold">{request.type}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Date de début</p>
                    <p className="font-semibold">
                      {new Date(request.startDate).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">Date de fin</p>
                    <p className="font-semibold">
                      {new Date(request.endDate).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">Demandé le</p>
                    <p className="font-semibold">
                      {new Date(request.createdAt).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                </div>

                {request.reason && (
                  <div className="mt-4">
                    <p className="text-sm text-gray-600">Motif</p>
                    <p className="text-sm">{request.reason}</p>
                  </div>
                )}

                {request.status === 'pending' && (
                  <div className="flex gap-3 mt-4">
                    <Button
                      onClick={() => handleApprove(request.id)}
                      disabled={actionInProgress === request.id}
                      className="flex-1"
                    >
                      Approuver
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => openRejectModal(request)}
                      disabled={actionInProgress === request.id}
                      className="flex-1"
                    >
                      Rejeter
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Modal de rejet */}
      {showRejectModal && selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Rejeter la demande</CardTitle>
              <CardDescription>
                {selectedRequest.employeeFirstName} {selectedRequest.employeeLastName} -{' '}
                {new Date(selectedRequest.startDate).toLocaleDateString('fr-FR')} au{' '}
                {new Date(selectedRequest.endDate).toLocaleDateString('fr-FR')}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="rejectionReason">Motif du refus (optionnel)</Label>
                <textarea
                  id="rejectionReason"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  rows={4}
                  className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Expliquez la raison du refus..."
                />
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowRejectModal(false)}
                  className="flex-1"
                  disabled={actionInProgress === selectedRequest.id}
                >
                  Annuler
                </Button>
                <Button
                  onClick={handleReject}
                  className="flex-1"
                  disabled={actionInProgress === selectedRequest.id}
                >
                  {actionInProgress === selectedRequest.id ? 'Rejet...' : 'Confirmer le rejet'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
