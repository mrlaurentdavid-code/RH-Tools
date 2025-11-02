import { CommissionRule } from '@/types/employee'

/**
 * Calcule la prime CA selon les règles de commission
 * Prend le palier le plus élevé atteint (non cumulatif)
 */
export function calculateCommissionCA(
  caPrestationsTTC: number,
  rules: CommissionRule[]
): number {
  // Trier les règles par montant décroissant
  const sortedRules = rules
    .filter(r => r.isActive)
    .sort((a, b) => b.minAmount - a.minAmount)

  // Trouver le premier palier atteint (le plus élevé)
  for (const rule of sortedRules) {
    if (caPrestationsTTC >= rule.minAmount) {
      return rule.commission
    }
  }

  return 0
}

/**
 * Calcule la prime produits (20% sur CA HT)
 * CA TTC / 1.20 = CA HT
 * CA HT × rate = Prime
 */
export function calculateCommissionProducts(
  caProductsTTC: number,
  rate: number = 0.20
): number {
  const caProductsHT = caProductsTTC / 1.20 // Déduction TVA 20%
  return parseFloat((caProductsHT * rate).toFixed(2))
}

/**
 * Calcule le nombre de jours ouvrés entre deux dates
 * (Lundi à Samedi, dimanche exclu)
 */
export function calculateWorkDays(startDate: Date, endDate: Date): number {
  let workDays = 0
  const current = new Date(startDate)

  while (current <= endDate) {
    const dayOfWeek = current.getDay()
    // 0 = Dimanche, 1-6 = Lundi à Samedi
    if (dayOfWeek !== 0) {
      workDays++
    }
    current.setDate(current.getDate() + 1)
  }

  return workDays
}

/**
 * Formate les congés pour l'affichage
 * Ex: "du samedi 20 septembre au samedi 27 septembre inclus."
 */
export function formatLeaves(startDate: Date, endDate: Date): string {
  const options: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  }

  const start = startDate.toLocaleDateString('fr-FR', options)
  const end = endDate.toLocaleDateString('fr-FR', options)

  return `du ${start} au ${end} inclus.`
}

/**
 * Calcule le nombre de jours travaillés pour un employé dans une période donnée
 * en fonction de ses jours de travail habituels
 *
 * @param startDate - Date de début de la période
 * @param endDate - Date de fin de la période
 * @param workingDays - Jours de travail de l'employé (ex: "monday,tuesday,wednesday,thursday,friday")
 * @param leaveDays - Nombre de jours de congé à soustraire
 * @returns Le nombre de jours effectivement travaillés
 */
export function calculateEmployeeWorkDays(
  startDate: Date,
  endDate: Date,
  workingDays: string,
  leaveDays: number = 0
): number {
  const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
  const workingDaysSet = new Set(workingDays.split(',').map(d => d.trim().toLowerCase()))

  let workDaysCount = 0
  const current = new Date(startDate)

  while (current <= endDate) {
    const dayOfWeek = current.getDay() // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    const dayName = dayNames[dayOfWeek]

    if (workingDaysSet.has(dayName)) {
      workDaysCount++
    }

    current.setDate(current.getDate() + 1)
  }

  // Soustraire les jours de congé
  return Math.max(0, workDaysCount - leaveDays)
}
