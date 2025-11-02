export interface TemplateData {
  firstName: string
  lastName: string
  fullName: string
  commissionCA: number
  commissionProducts: number
  tips: number
  leaves: string
  baseSalary: number
  caPrestations: number
  caProducts: number
  caTotal: number
  month: string
  year: string
}

/**
 * Remplace les variables dans un template
 */
export function applyTemplate(template: string, data: TemplateData): string {
  let result = template

  // Remplacer toutes les variables
  result = result.replace(/{firstName}/g, data.firstName)
  result = result.replace(/{lastName}/g, data.lastName)
  result = result.replace(/{fullName}/g, data.fullName)
  result = result.replace(/{commissionCA}/g, data.commissionCA.toString())
  result = result.replace(/{commissionProducts}/g, data.commissionProducts.toFixed(2))
  result = result.replace(/{tips}/g, data.tips.toString())
  result = result.replace(/{leaves}/g, data.leaves)
  result = result.replace(/{baseSalary}/g, data.baseSalary.toString())
  result = result.replace(/{caPrestations}/g, data.caPrestations.toFixed(2))
  result = result.replace(/{caProducts}/g, data.caProducts.toFixed(2))
  result = result.replace(/{caTotal}/g, data.caTotal.toFixed(2))
  result = result.replace(/{month}/g, data.month)
  result = result.replace(/{year}/g, data.year)

  return result
}

/**
 * Récupère le template actif
 */
export async function getActiveTemplate(): Promise<string> {
  // Pour l'instant, retourne le template par défaut
  // Plus tard, cela fera un appel API
  return `Employé: {firstName} {lastName}
Prime CA: {commissionCA}€
Prime produit: {commissionProducts}€
Pourboire: {tips}€
Congés: {leaves}`
}

/**
 * Valide qu'un template contient des variables valides
 */
export function validateTemplate(template: string): { valid: boolean; errors: string[] } {
  const errors: string[] = []

  // Extraire toutes les variables du template
  const variablePattern = /{(\w+)}/g
  const matches = template.matchAll(variablePattern)

  const validVariables = [
    'firstName', 'lastName', 'fullName',
    'commissionCA', 'commissionProducts', 'tips', 'leaves',
    'baseSalary', 'caPrestations', 'caProducts', 'caTotal',
    'month', 'year'
  ]

  for (const match of matches) {
    const variable = match[1]
    if (!validVariables.includes(variable)) {
      errors.push(`Variable inconnue: {${variable}}`)
    }
  }

  return {
    valid: errors.length === 0,
    errors
  }
}
