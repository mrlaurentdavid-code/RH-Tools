import * as XLSX from 'xlsx'

export interface PlanityStatsRow {
  collaborateur: string
  caPrestations: number
  caProducts: number
  caTotal: number
}

export interface PlanityTipsRow {
  collaborateur: string
  tips: number
}

export interface PlanityExportData {
  period: {
    start: Date
    end: Date
  }
  stats: PlanityStatsRow[]
  tips: PlanityTipsRow[]
}

/**
 * Parse un fichier Excel Planity
 */
export async function parsePlanityExcel(file: File): Promise<PlanityExportData> {
  const buffer = await file.arrayBuffer()
  const workbook = XLSX.read(buffer, { type: 'buffer' })

  // Extraire la période du nom de fichier
  // Format attendu: export-DD-MM-YYYY-DD-MM-YYYY_xxx.xlsx
  const filename = file.name
  const period = extractPeriodFromFilename(filename)

  // Parser la feuille "Stats collaborateurs"
  const statsSheet = workbook.Sheets['Stats collaborateurs']
  if (!statsSheet) {
    throw new Error('Feuille "Stats collaborateurs" non trouvée')
  }

  const statsData = XLSX.utils.sheet_to_json(statsSheet, { header: 1 }) as any[][]
  const stats = parseStatsSheet(statsData)

  // Parser la feuille "Montant pourboires par collab"
  const tipsSheet = workbook.Sheets['Montant pourboires par collab']
  if (!tipsSheet) {
    throw new Error('Feuille "Montant pourboires par collab" non trouvée')
  }

  const tipsData = XLSX.utils.sheet_to_json(tipsSheet, { header: 1 }) as any[][]
  const tips = parseTipsSheet(tipsData)

  return {
    period,
    stats,
    tips,
  }
}

/**
 * Extrait la période depuis le nom de fichier
 * Format: export-01-10-2025-31-10-2025_xxx.xlsx
 */
function extractPeriodFromFilename(filename: string): { start: Date; end: Date } {
  const match = filename.match(/export-(\d{2})-(\d{2})-(\d{4})-(\d{2})-(\d{2})-(\d{4})/)

  if (!match) {
    // Fallback: utiliser le mois en cours
    const now = new Date()
    const start = new Date(now.getFullYear(), now.getMonth(), 1)
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    return { start, end }
  }

  const [, startDay, startMonth, startYear, endDay, endMonth, endYear] = match

  return {
    start: new Date(parseInt(startYear), parseInt(startMonth) - 1, parseInt(startDay)),
    end: new Date(parseInt(endYear), parseInt(endMonth) - 1, parseInt(endDay)),
  }
}

/**
 * Parse la feuille Stats collaborateurs
 */
function parseStatsSheet(data: any[][]): PlanityStatsRow[] {
  // Trouver la ligne d'en-tête
  let headerRowIndex = -1
  for (let i = 0; i < data.length; i++) {
    const row = data[i]
    if (row.some(cell => cell && cell.toString().toLowerCase().includes('collaborateur'))) {
      headerRowIndex = i
      break
    }
  }

  if (headerRowIndex === -1) {
    throw new Error('En-tête non trouvé dans Stats collaborateurs')
  }

  const headers = data[headerRowIndex].map(h => h?.toString().toLowerCase() || '')
  const collabIndex = headers.findIndex(h => h.includes('collaborateur'))
  const caPrestationsIndex = headers.findIndex(h => h.includes('ca prestations'))
  const caProductsIndex = headers.findIndex(h => h.includes('ca produits'))
  const caTotalIndex = headers.findIndex(h => h.includes('ca total'))

  const stats: PlanityStatsRow[] = []

  for (let i = headerRowIndex + 1; i < data.length; i++) {
    const row = data[i]
    if (!row || !row[collabIndex]) continue

    const collaborateur = row[collabIndex]?.toString().trim()
    if (!collaborateur || collaborateur === '') continue

    // Filtrer les lignes non-employés
    const ignored = ['boutique en ligne', 'non attribués', 'non attribué', 'total']
    if (ignored.some(term => collaborateur.toLowerCase().includes(term))) continue

    stats.push({
      collaborateur,
      caPrestations: parseFloat(row[caPrestationsIndex] || 0),
      caProducts: parseFloat(row[caProductsIndex] || 0),
      caTotal: parseFloat(row[caTotalIndex] || 0),
    })
  }

  return stats
}

/**
 * Parse la feuille Montant pourboires
 */
function parseTipsSheet(data: any[][]): PlanityTipsRow[] {
  // Trouver la ligne d'en-tête
  let headerRowIndex = -1
  for (let i = 0; i < data.length; i++) {
    const row = data[i]
    if (row.some(cell => cell && cell.toString().toLowerCase().includes('collaborateur'))) {
      headerRowIndex = i
      break
    }
  }

  if (headerRowIndex === -1) {
    throw new Error('En-tête non trouvé dans Montant pourboires')
  }

  const headers = data[headerRowIndex].map(h => h?.toString().toLowerCase() || '')
  const collabIndex = headers.findIndex(h => h.includes('collaborateur'))
  const tipsIndex = headers.findIndex(h => h.includes('pourboire'))

  const tips: PlanityTipsRow[] = []

  for (let i = headerRowIndex + 1; i < data.length; i++) {
    const row = data[i]
    if (!row || !row[collabIndex]) continue

    const collaborateur = row[collabIndex]?.toString().trim()
    if (!collaborateur || collaborateur === '') continue

    // Filtrer les lignes non-employés
    const ignored = ['boutique en ligne', 'non attribués', 'non attribué', 'total']
    if (ignored.some(term => collaborateur.toLowerCase().includes(term))) continue

    tips.push({
      collaborateur,
      tips: parseFloat(row[tipsIndex] || 0),
    })
  }

  return tips
}

/**
 * Matching des noms Planity avec les employés
 */
export function matchEmployeeName(planityName: string, employeePlanityName: string): boolean {
  const normalize = (str: string) => str.toLowerCase().trim()
  return normalize(planityName) === normalize(employeePlanityName)
}
