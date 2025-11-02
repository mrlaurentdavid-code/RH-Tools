import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-gray-600 mt-1">
          Bienvenue sur le générateur de déclarations de salaires
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Employés</CardTitle>
            <CardDescription>Gérer les employés</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">0</p>
            <p className="text-sm text-gray-500">employés actifs</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Rapports</CardTitle>
            <CardDescription>Consulter l'historique</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">0</p>
            <p className="text-sm text-gray-500">rapports générés</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Dernier rapport</CardTitle>
            <CardDescription>Période</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">-</p>
            <p className="text-sm text-gray-500">Aucun rapport</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
