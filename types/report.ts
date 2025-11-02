export interface ReportEmployee {
  id?: string
  employeeId: string
  employeeName: string
  planityName: string
  caPrestationsTTC: number
  caProductsTTC: number
  caTotal: number
  commissionCA: number
  commissionProducts: number
  tips: number
  leaves: string
  leaveDays: number
  workDays: number
  generatedText: string
}

export interface Report {
  id?: string
  period: string
  startDate: Date
  endDate: Date
  generatedAt?: Date
  excelFileName: string
  excelFileHash: string
  employees: ReportEmployee[]
}

export interface GenerateReportRequest {
  excelFile: File
}

export interface GenerateReportResponse {
  report: Report
  warnings: string[]
}
