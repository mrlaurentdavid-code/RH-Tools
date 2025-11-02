import { google } from 'googleapis'

export interface LeaveRequestRow {
  rowId: string
  timestamp: string
  firstName: string
  lastName: string
  email: string
  startDate: string
  endDate: string
  type: string
  reason?: string
}

export async function getGoogleSheetsClient() {
  const credentials = process.env.GOOGLE_SERVICE_ACCOUNT_JSON

  if (!credentials) {
    throw new Error('GOOGLE_SERVICE_ACCOUNT_JSON non configuré dans .env.local')
  }

  const auth = new google.auth.GoogleAuth({
    credentials: JSON.parse(credentials),
    scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
  })

  return google.sheets({ version: 'v4', auth })
}

export async function fetchLeaveRequests(): Promise<LeaveRequestRow[]> {
  const spreadsheetId = process.env.GOOGLE_SHEET_ID

  if (!spreadsheetId) {
    throw new Error('GOOGLE_SHEET_ID non configuré dans .env.local')
  }

  const sheets = await getGoogleSheetsClient()

  // Récupérer les données de la feuille (on suppose que c'est la première feuille)
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: 'A:G', // Colonnes A à G : Timestamp, Prénom, Nom, Email, Date début, Date fin, Motif
  })

  const rows = response.data.values

  if (!rows || rows.length === 0) {
    return []
  }

  // Ignorer la première ligne (en-têtes)
  const dataRows = rows.slice(1)

  return dataRows.map((row, index) => ({
    rowId: `row-${index + 2}`, // +2 car index 0 = ligne 2 (ligne 1 = headers)
    timestamp: row[0] || '',
    firstName: row[1] || '',
    lastName: row[2] || '',
    email: row[3] || '',
    startDate: row[4] || '',
    endDate: row[5] || '',
    type: 'CP', // Type par défaut
    reason: row[6] || undefined, // Motif maintenant en colonne 6
  }))
}
