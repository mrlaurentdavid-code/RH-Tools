export interface Employee {
  id: string
  firstName: string
  lastName: string
  planityName: string
  baseSalary: number
  productCommissionRate: number
  isActive: boolean
  createdAt: Date
  updatedAt: Date
  commissionRules?: CommissionRule[]
}

export interface CommissionRule {
  id: string
  employeeId: string
  minAmount: number
  commission: number
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export interface CreateEmployeeData {
  firstName: string
  lastName: string
  planityName: string
  baseSalary: number
  productCommissionRate?: number
}

export interface UpdateEmployeeData {
  firstName?: string
  lastName?: string
  planityName?: string
  baseSalary?: number
  productCommissionRate?: number
  isActive?: boolean
}
