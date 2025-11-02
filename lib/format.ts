/**
 * Formate une période au format "YYYY-MM" en "Mois Année"
 * Ex: "2025-09" → "Septembre 2025"
 */
export function formatPeriod(period: string): string {
  const [year, month] = period.split('-')
  const months = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ]
  const monthIndex = parseInt(month, 10) - 1
  return `${months[monthIndex]} ${year}`
}

/**
 * Formate un montant en euros
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(amount)
}
