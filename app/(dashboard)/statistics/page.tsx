import { Card, CardContent } from '@/components/ui/card'

export default function StatisticsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Statistiques</h1>
        <p className="text-gray-600 mt-1">
          Vue d'ensemble des performances
        </p>
      </div>

      <Card>
        <CardContent className="py-12 text-center">
          <p className="text-gray-500">
            Fonctionnalité en cours de développement (Phase 3)
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
