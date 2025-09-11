// Import Utilities for Data Management
// Handles CSV import functionality with validation and error reporting

import {
  MockCustomer,
  MockProduct,
  MockRoute,
  MockMasterRoute,
  MockUser,
  MockTransaction
} from './mockDataGenerator'

// Import result types
export interface ImportResult<T> {
  success: boolean
  data: T[]
  errors: ImportError[]
  warnings: ImportWarning[]
  totalRows: number
  validRows: number
  invalidRows: number
}

export interface ImportError {
  row: number
  field: string
  value: any
  message: string
  severity: 'error' | 'warning'
}

export interface ImportWarning {
  row: number
  field: string
  value: any
  message: string
}

// Import options
export interface ImportOptions {
  skipHeader: boolean
  updateExisting: boolean
  validateOnly: boolean
  maxErrors: number
}

const defaultImportOptions: ImportOptions = {
  skipHeader: true,
  updateExisting: false,
  validateOnly: false,
  maxErrors: 100
}

// Validation functions
const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

const isValidPhone = (phone: string): boolean => {
  const phoneRegex = /^\+?[0-9\s\-\(\)]{10,}$/
  return phoneRegex.test(phone)
}

const isValidDate = (dateString: string): boolean => {
  if (!dateString) return true // Optional field
  const date = new Date(dateString)
  return !isNaN(date.getTime())
}

const isValidNumber = (value: string): boolean => {
  return !isNaN(Number(value)) && isFinite(Number(value))
}

const isValidBoolean = (value: string): boolean => {
  const lowerValue = value.toLowerCase().trim()
  return ['yes', 'no', 'true', 'false', '1', '0'].includes(lowerValue)
}

const parseBoolean = (value: string): boolean => {
  const lowerValue = value.toLowerCase().trim()
  return ['yes', 'true', '1'].includes(lowerValue)
}

const isValidRole = (role: string): boolean => {
  const validRoles = ['admin', 'recovery_officer', 'kpo', 'manager', 'order_booker', 'deliveryman']
  return validRoles.includes(role.toLowerCase())
}

const isValidStatus = (status: string, validStatuses: string[]): boolean => {
  return validStatuses.includes(status.toLowerCase())
}

// CSV parsing function
const parseCSV = (csvContent: string): string[][] => {
  const lines = csvContent.split('\n')
  const result: string[][] = []
  
  for (const line of lines) {
    if (line.trim() === '') continue
    
    const row: string[] = []
    let current = ''
    let inQuotes = false
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i]
      
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"'
          i++ // Skip next quote
        } else {
          inQuotes = !inQuotes
        }
      } else if (char === ',' && !inQuotes) {
        row.push(current.trim())
        current = ''
      } else {
        current += char
      }
    }
    
    row.push(current.trim())
    result.push(row)
  }
  
  return result
}

// Customer import validation
export const validateCustomerImport = (csvContent: string, options: Partial<ImportOptions> = {}): ImportResult<MockCustomer> => {
  const opts = { ...defaultImportOptions, ...options }
  const rows = parseCSV(csvContent)
  const errors: ImportError[] = []
  const warnings: ImportWarning[] = []
  const validData: MockCustomer[] = []
  
  if (rows.length === 0) {
    return {
      success: false,
      data: [],
      errors: [{ row: 0, field: 'file', value: '', message: 'CSV file is empty', severity: 'error' }],
      warnings: [],
      totalRows: 0,
      validRows: 0,
      invalidRows: 0
    }
  }
  
  const startRow = opts.skipHeader ? 1 : 0
  const expectedHeaders = ['Customer ID', 'Company Name', 'Email', 'Phone', 'Address', 'Route ID', 'Channel', 'Sub Channel', 'Customer Class', 'Credit Limit', 'Payout Amount', 'Arrears Amount', 'Active']
  
  // Validate headers if present
  if (opts.skipHeader && rows[0].length !== expectedHeaders.length) {
    warnings.push({
      row: 1,
      field: 'headers',
      value: rows[0].length,
      message: `Expected ${expectedHeaders.length} columns, found ${rows[0].length}`
    })
  }
  
  for (let i = startRow; i < rows.length; i++) {
    const row = rows[i]
    const rowNumber = i + 1
    let hasErrors = false
    
    if (row.length < expectedHeaders.length) {
      errors.push({
        row: rowNumber,
        field: 'row',
        value: row.length,
        message: `Insufficient columns. Expected ${expectedHeaders.length}, found ${row.length}`,
        severity: 'error'
      })
      hasErrors = true
      continue
    }
    
    const [id, name, email, phone, address, routeId, channel, subChannel, customerClass, creditLimit, payoutAmount, arrearsAmount, active] = row
    
    // Validate required fields
    if (!id?.trim()) {
      errors.push({ row: rowNumber, field: 'Customer ID', value: id, message: 'Customer ID is required', severity: 'error' })
      hasErrors = true
    }
    
    if (!name?.trim()) {
      errors.push({ row: rowNumber, field: 'Company Name', value: name, message: 'Company Name is required', severity: 'error' })
      hasErrors = true
    }
    
    // Validate email format
    if (email && !isValidEmail(email)) {
      errors.push({ row: rowNumber, field: 'Email', value: email, message: 'Invalid email format', severity: 'error' })
      hasErrors = true
    }
    
    // Validate phone format
    if (phone && !isValidPhone(phone)) {
      warnings.push({ row: rowNumber, field: 'Phone', value: phone, message: 'Phone number format may be invalid' })
    }
    
    // Validate customer class
    if (customerClass && !['A', 'B', 'C', 'D'].includes(customerClass.toUpperCase())) {
      errors.push({ row: rowNumber, field: 'Customer Class', value: customerClass, message: 'Customer Class must be A, B, C, or D', severity: 'error' })
      hasErrors = true
    }
    
    // Validate numeric fields
    if (creditLimit && !isValidNumber(creditLimit)) {
      errors.push({ row: rowNumber, field: 'Credit Limit', value: creditLimit, message: 'Credit Limit must be a valid number', severity: 'error' })
      hasErrors = true
    }
    
    if (payoutAmount && !isValidNumber(payoutAmount)) {
      errors.push({ row: rowNumber, field: 'Payout Amount', value: payoutAmount, message: 'Payout Amount must be a valid number', severity: 'error' })
      hasErrors = true
    }
    
    if (arrearsAmount && !isValidNumber(arrearsAmount)) {
      errors.push({ row: rowNumber, field: 'Arrears Amount', value: arrearsAmount, message: 'Arrears Amount must be a valid number', severity: 'error' })
      hasErrors = true
    }
    
    // Validate boolean fields
    if (active && !isValidBoolean(active)) {
      errors.push({ row: rowNumber, field: 'Active', value: active, message: 'Active must be Yes/No or True/False', severity: 'error' })
      hasErrors = true
    }
    
    if (!hasErrors) {
      const customer: MockCustomer = {
        id: id.trim(),
        name: name.trim(),
        email: email?.trim() || null,
        phone: phone?.trim() || null,
        address: address?.trim() || null,
        route_id: routeId?.trim() || null,
        route_name: undefined,
        master_route: null,
        channel: channel?.trim() || null,
        sub_channel: subChannel?.trim() || null,
        order_booker_name: null,
        supplyman_name: null,
        customer_class: customerClass?.toUpperCase() || null,
        customer_type: null,
        customer_status: null,
        credit_limit: creditLimit ? Number(creditLimit) : 0,
        payout_amount: payoutAmount ? Number(payoutAmount) : 0,
        arrears_amount: arrearsAmount ? Number(arrearsAmount) : 0,
        discount_percentage: 0,
        group_a: null,
        group_b: null,
        is_active: active ? parseBoolean(active) : true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
      
      validData.push(customer)
    }
    
    if (errors.length >= opts.maxErrors) {
      errors.push({
        row: rowNumber,
        field: 'import',
        value: '',
        message: `Maximum error limit (${opts.maxErrors}) reached. Import stopped.`,
        severity: 'error'
      })
      break
    }
  }
  
  return {
    success: errors.length === 0,
    data: validData,
    errors,
    warnings,
    totalRows: rows.length - (opts.skipHeader ? 1 : 0),
    validRows: validData.length,
    invalidRows: (rows.length - (opts.skipHeader ? 1 : 0)) - validData.length
  }
}

// Product import validation
export const validateProductImport = (csvContent: string, options: Partial<ImportOptions> = {}): ImportResult<MockProduct> => {
  const opts = { ...defaultImportOptions, ...options }
  const rows = parseCSV(csvContent)
  const errors: ImportError[] = []
  const warnings: ImportWarning[] = []
  const validData: MockProduct[] = []
  
  if (rows.length === 0) {
    return {
      success: false,
      data: [],
      errors: [{ row: 0, field: 'file', value: '', message: 'CSV file is empty', severity: 'error' }],
      warnings: [],
      totalRows: 0,
      validRows: 0,
      invalidRows: 0
    }
  }
  
  const startRow = opts.skipHeader ? 1 : 0
  const expectedHeaders = ['Product ID', 'Product Name', 'SKU', 'Description', 'Category', 'Unit Price', 'Cost Price', 'Unit of Measure', 'Stock Quantity', 'Reorder Level', 'Active']
  
  for (let i = startRow; i < rows.length; i++) {
    const row = rows[i]
    const rowNumber = i + 1
    let hasErrors = false
    
    if (row.length < expectedHeaders.length) {
      errors.push({
        row: rowNumber,
        field: 'row',
        value: row.length,
        message: `Insufficient columns. Expected ${expectedHeaders.length}, found ${row.length}`,
        severity: 'error'
      })
      hasErrors = true
      continue
    }
    
    const [id, name, sku, description, category, unitPrice, costPrice, unitOfMeasure, stockQuantity, reorderLevel, active] = row
    
    // Validate required fields
    if (!id?.trim()) {
      errors.push({ row: rowNumber, field: 'Product ID', value: id, message: 'Product ID is required', severity: 'error' })
      hasErrors = true
    }
    
    if (!name?.trim()) {
      errors.push({ row: rowNumber, field: 'Product Name', value: name, message: 'Product Name is required', severity: 'error' })
      hasErrors = true
    }
    
    if (!sku?.trim()) {
      errors.push({ row: rowNumber, field: 'SKU', value: sku, message: 'SKU is required', severity: 'error' })
      hasErrors = true
    }
    
    // Validate numeric fields
    if (unitPrice && !isValidNumber(unitPrice)) {
      errors.push({ row: rowNumber, field: 'Unit Price', value: unitPrice, message: 'Unit Price must be a valid number', severity: 'error' })
      hasErrors = true
    }
    
    if (costPrice && !isValidNumber(costPrice)) {
      errors.push({ row: rowNumber, field: 'Cost Price', value: costPrice, message: 'Cost Price must be a valid number', severity: 'error' })
      hasErrors = true
    }
    
    if (stockQuantity && !isValidNumber(stockQuantity)) {
      errors.push({ row: rowNumber, field: 'Stock Quantity', value: stockQuantity, message: 'Stock Quantity must be a valid number', severity: 'error' })
      hasErrors = true
    }
    
    if (reorderLevel && !isValidNumber(reorderLevel)) {
      errors.push({ row: rowNumber, field: 'Reorder Level', value: reorderLevel, message: 'Reorder Level must be a valid number', severity: 'error' })
      hasErrors = true
    }
    
    // Validate boolean fields
    if (active && !isValidBoolean(active)) {
      errors.push({ row: rowNumber, field: 'Active', value: active, message: 'Active must be Yes/No or True/False', severity: 'error' })
      hasErrors = true
    }
    
    if (!hasErrors) {
      const product: MockProduct = {
        id: id.trim(),
        name: name.trim(),
        sku: sku.trim(),
        description: description?.trim() || null,
        category: category?.trim() || 'General',
        unit_price: unitPrice ? Number(unitPrice) : 0,
        cost_price: costPrice ? Number(costPrice) : 0,
        unit_of_measure: unitOfMeasure?.trim() || 'pcs',
        stock_quantity: stockQuantity ? Number(stockQuantity) : 0,
        reorder_level: reorderLevel ? Number(reorderLevel) : 0,
        supplier_id: null,
        supplier_name: undefined,
        is_active: active ? parseBoolean(active) : true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
      
      validData.push(product)
    }
    
    if (errors.length >= opts.maxErrors) {
      break
    }
  }
  
  return {
    success: errors.length === 0,
    data: validData,
    errors,
    warnings,
    totalRows: rows.length - (opts.skipHeader ? 1 : 0),
    validRows: validData.length,
    invalidRows: (rows.length - (opts.skipHeader ? 1 : 0)) - validData.length
  }
}

// User import validation
export const validateUserImport = (csvContent: string, options: Partial<ImportOptions> = {}): ImportResult<MockUser> => {
  const opts = { ...defaultImportOptions, ...options }
  const rows = parseCSV(csvContent)
  const errors: ImportError[] = []
  const warnings: ImportWarning[] = []
  const validData: MockUser[] = []
  
  if (rows.length === 0) {
    return {
      success: false,
      data: [],
      errors: [{ row: 0, field: 'file', value: '', message: 'CSV file is empty', severity: 'error' }],
      warnings: [],
      totalRows: 0,
      validRows: 0,
      invalidRows: 0
    }
  }
  
  const startRow = opts.skipHeader ? 1 : 0
  const expectedHeaders = ['User ID', 'Full Name', 'Email', 'Role', 'Phone', 'Address', 'Active']
  
  for (let i = startRow; i < rows.length; i++) {
    const row = rows[i]
    const rowNumber = i + 1
    let hasErrors = false
    
    if (row.length < expectedHeaders.length) {
      errors.push({
        row: rowNumber,
        field: 'row',
        value: row.length,
        message: `Insufficient columns. Expected ${expectedHeaders.length}, found ${row.length}`,
        severity: 'error'
      })
      hasErrors = true
      continue
    }
    
    const [id, fullName, email, role, phone, address, active] = row
    
    // Validate required fields
    if (!id?.trim()) {
      errors.push({ row: rowNumber, field: 'User ID', value: id, message: 'User ID is required', severity: 'error' })
      hasErrors = true
    }
    
    if (!fullName?.trim()) {
      errors.push({ row: rowNumber, field: 'Full Name', value: fullName, message: 'Full Name is required', severity: 'error' })
      hasErrors = true
    }
    
    if (!email?.trim()) {
      errors.push({ row: rowNumber, field: 'Email', value: email, message: 'Email is required', severity: 'error' })
      hasErrors = true
    } else if (!isValidEmail(email)) {
      errors.push({ row: rowNumber, field: 'Email', value: email, message: 'Invalid email format', severity: 'error' })
      hasErrors = true
    }
    
    if (!role?.trim()) {
      errors.push({ row: rowNumber, field: 'Role', value: role, message: 'Role is required', severity: 'error' })
      hasErrors = true
    } else if (!isValidRole(role)) {
      errors.push({ row: rowNumber, field: 'Role', value: role, message: 'Invalid role. Must be admin, recovery_officer, kpo, manager, order_booker, or deliveryman', severity: 'error' })
      hasErrors = true
    }
    
    // Validate phone format
    if (phone && !isValidPhone(phone)) {
      warnings.push({ row: rowNumber, field: 'Phone', value: phone, message: 'Phone number format may be invalid' })
    }
    
    // Validate boolean fields
    if (active && !isValidBoolean(active)) {
      errors.push({ row: rowNumber, field: 'Active', value: active, message: 'Active must be Yes/No or True/False', severity: 'error' })
      hasErrors = true
    }
    
    if (!hasErrors) {
      const user: MockUser = {
        id: id.trim(),
        full_name: fullName.trim(),
        email: email.trim(),
        role: role.toLowerCase() as any,
        phone: phone?.trim() || null,
        address: address?.trim() || null,
        is_active: active ? parseBoolean(active) : true,
        created_at: new Date().toISOString()
      }
      
      validData.push(user)
    }
    
    if (errors.length >= opts.maxErrors) {
      break
    }
  }
  
  return {
    success: errors.length === 0,
    data: validData,
    errors,
    warnings,
    totalRows: rows.length - (opts.skipHeader ? 1 : 0),
    validRows: validData.length,
    invalidRows: (rows.length - (opts.skipHeader ? 1 : 0)) - validData.length
  }
}

// Generic import progress tracking
export class ImportProgressTracker {
  private totalRows: number = 0
  private processedRows: number = 0
  private errors: ImportError[] = []
  private warnings: ImportWarning[] = []
  private onProgress?: (progress: ImportProgress) => void
  
  constructor(totalRows: number, onProgress?: (progress: ImportProgress) => void) {
    this.totalRows = totalRows
    this.onProgress = onProgress
  }
  
  updateProgress(processedRows: number, errors: ImportError[] = [], warnings: ImportWarning[] = []) {
    this.processedRows = processedRows
    this.errors = [...this.errors, ...errors]
    this.warnings = [...this.warnings, ...warnings]
    
    if (this.onProgress) {
      this.onProgress({
        totalRows: this.totalRows,
        processedRows: this.processedRows,
        percentage: Math.round((this.processedRows / this.totalRows) * 100),
        errors: this.errors,
        warnings: this.warnings,
        isComplete: this.processedRows >= this.totalRows
      })
    }
  }
  
  getProgress(): ImportProgress {
    return {
      totalRows: this.totalRows,
      processedRows: this.processedRows,
      percentage: Math.round((this.processedRows / this.totalRows) * 100),
      errors: this.errors,
      warnings: this.warnings,
      isComplete: this.processedRows >= this.totalRows
    }
  }
}

export interface ImportProgress {
  totalRows: number
  processedRows: number
  percentage: number
  errors: ImportError[]
  warnings: ImportWarning[]
  isComplete: boolean
}

export default {
  validateCustomerImport,
  validateProductImport,
  validateUserImport,
  ImportProgressTracker
}