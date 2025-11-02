import Link from 'next/link'
import { getCurrentUser } from '@/lib/auth'
import { redirect } from 'next/navigation'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/login')
  }

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200">
        <div className="p-6">
          <h1 className="text-xl font-bold text-primary">Apex Horizon</h1>
          <p className="text-sm text-gray-500 mt-1">Salary Generator</p>
        </div>

        <nav className="px-3">
          <div className="space-y-1">
            <Link
              href="/dashboard"
              className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-gray-100 transition-colors"
            >
              Dashboard
            </Link>
            <Link
              href="/dashboard/employees"
              className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-gray-100 transition-colors"
            >
              Employés
            </Link>
            <Link
              href="/dashboard/generate"
              className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-gray-100 transition-colors"
            >
              Générer
            </Link>
            <Link
              href="/dashboard/reports"
              className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-gray-100 transition-colors"
            >
              Rapports
            </Link>
            <Link
              href="/dashboard/leaves"
              className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-gray-100 transition-colors"
            >
              Congés
            </Link>
            <Link
              href="/dashboard/statistics"
              className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-gray-100 transition-colors"
            >
              Statistiques
            </Link>
            <Link
              href="/dashboard/settings"
              className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-gray-100 transition-colors"
            >
              Paramètres
            </Link>
          </div>
        </nav>

        <div className="absolute bottom-0 left-0 right-0 w-64 p-4 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">{user.name}</p>
              <p className="text-xs text-gray-500">{user.email}</p>
            </div>
            <form action="/api/auth/logout" method="POST">
              <button
                type="submit"
                className="text-sm text-gray-600 hover:text-gray-900"
              >
                Déconnexion
              </button>
            </form>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-8">
        {children}
      </main>
    </div>
  )
}
