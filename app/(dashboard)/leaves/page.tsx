import { Card, CardContent } from '@/components/ui/card'

export default function LeavesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Gestion des congés</h1>
        <p className="text-gray-600 mt-1">
          Gérer les congés des employés
        </p>
      </div>

      <Card>
        <CardContent className="py-12 text-center">
          <p className="text-gray-500">
            Fonctionnalité en cours de développement (Phase 2)
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
