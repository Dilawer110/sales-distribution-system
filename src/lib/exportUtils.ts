// Export Utilities for Data Management
// Handles Excel and CSV export functionality with proper formatting

import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'
import {
  MockCustomer,
  MockProduct,
  MockRoute,
  MockMasterRoute,
  MockUser,
  MockTransaction
} from './mockDataGenerator'

// Export formats
export type ExportFormat = 'excel' | 'csv'

// Export data types
export interface ExportData {
  customers?: MockCustomer[]
  products?: MockProduct[]
  routes?: MockRoute[]
  masterRoutes?: MockMasterRoute[]
  users?: MockUser[]
  transactions?: MockTransaction[]
}

// Export options
export interface ExportOptions {
  format: ExportFormat
  includeHeaders: boolean
  dateFormat: 'iso' | 'readable'
  filename?: string
}

// Default export options
const defaultOptions: ExportOptions = {
  format: 'excel',
  includeHeaders: true,
  dateFormat: 'readable',
}

// Utility functions for data formatting
const formatDate = (dateString: string, format: 'iso' | 'readable'): string => {
  if (!dateString) return ''
  const date = new Date(dateString)
  if (format === 'iso') {
    return date.toISOString()
  }
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'PKR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount)
}

const formatBoolean = (value: boolean): string => {
  return value ? 'Yes' : 'No'
}

// Data formatters for each entity type
const formatCustomerData = (customers: MockCustomer[], options: ExportOptions) => {
  return customers.map(customer => ({
    'Customer ID': customer.id,
    'Company Name': customer.name,
    'Email': customer.email || '',
    'Phone': customer.phone || '',
    'Address': customer.address || '',
    'Route ID': customer.route_id || '',
    'Route Name': customer.route_name || '',
    'Master Route': customer.master_route || '',
    'Channel': customer.channel || '',
    'Sub Channel': customer.sub_channel || '',
    'Order Booker': customer.order_booker_name || '',
    'Salesman': customer.supplyman_name || '',
    'Customer Class': customer.customer_class || '',
    'Customer Type': customer.customer_type || '',
    'Customer Status': customer.customer_status || '',
    'Credit Limit': formatCurrency(customer.credit_limit),
    'Payout Amount': formatCurrency(customer.payout_amount),
    'Arrears Amount': formatCurrency(customer.arrears_amount),
    'Discount %': `${customer.discount_percentage}%`,
    'Group A': customer.group_a || '',
    'Group B': customer.group_b || '',
    'Active': formatBoolean(customer.is_active),
    'Created Date': formatDate(customer.created_at, options.dateFormat),
    'Updated Date': formatDate(customer.updated_at, options.dateFormat)
  }))
}

const formatProductData = (products: MockProduct[], options: ExportOptions) => {
  return products.map(product => ({
    'Product ID': product.id,
    'Product Name': product.name,
    'SKU': product.sku,
    'Description': product.description || '',
    'Category': product.category,
    'Unit Price': formatCurrency(product.unit_price),
    'Cost Price': formatCurrency(product.cost_price),
    'Unit of Measure': product.unit_of_measure,
    'Stock Quantity': product.stock_quantity,
    'Reorder Level': product.reorder_level,
    'Supplier ID': product.supplier_id || '',
    'Supplier Name': product.supplier_name || '',
    'Active': formatBoolean(product.is_active),
    'Created Date': formatDate(product.created_at, options.dateFormat),
    'Updated Date': formatDate(product.updated_at, options.dateFormat)
  }))
}

const formatRouteData = (routes: MockRoute[], options: ExportOptions) => {
  return routes.map(route => ({
    'Route ID': route.id,
    'Route Name': route.name,
    'Description': route.description || '',
    'Master Route ID': route.master_route_id || '',
    'Master Route Name': route.master_route_name || '',
    'Order Booker ID': route.order_booker_id || '',
    'Order Booker Name': route.order_booker_name || '',
    'Salesman ID': route.salesman_id || '',
    'Salesman Name': route.salesman_name || '',
    'Customer Count': route.customer_count,
    'Active': formatBoolean(route.is_active),
    'Created Date': formatDate(route.created_at, options.dateFormat),
    'Updated Date': formatDate(route.updated_at, options.dateFormat)
  }))
}

const formatMasterRouteData = (masterRoutes: MockMasterRoute[], options: ExportOptions) => {
  return masterRoutes.map(masterRoute => ({
    'Master Route ID': masterRoute.id,
    'Master Route Name': masterRoute.name,
    'Description': masterRoute.description || '',
    'Region': masterRoute.region,
    'Total Routes': masterRoute.total_routes,
    'Total Customers': masterRoute.total_customers,
    'Manager ID': masterRoute.manager_id || '',
    'Manager Name': masterRoute.manager_name || '',
    'Active': formatBoolean(masterRoute.is_active),
    'Created Date': formatDate(masterRoute.created_at, options.dateFormat),
    'Updated Date': formatDate(masterRoute.updated_at, options.dateFormat)
  }))
}

const formatUserData = (users: MockUser[], options: ExportOptions) => {
  return users.map(user => ({
    'User ID': user.id,
    'Full Name': user.full_name,
    'Email': user.email,
    'Role': user.role.replace('_', ' ').toUpperCase(),
    'Phone': user.phone || '',
    'Address': user.address || '',
    'Active': formatBoolean(user.is_active),
    'Created Date': formatDate(user.created_at, options.dateFormat)
  }))
}

const formatTransactionData = (transactions: MockTransaction[], options: ExportOptions) => {
  return transactions.map(transaction => ({
    'Transaction ID': transaction.id,
    'Order Number': transaction.order_number,
    'Customer ID': transaction.customer_id,
    'Customer Name': transaction.customer_name,
    'Product ID': transaction.product_id,
    'Product Name': transaction.product_name,
    'Route ID': transaction.route_id || '',
    'Route Name': transaction.route_name || '',
    'Order Booker ID': transaction.order_booker_id || '',
    'Order Booker Name': transaction.order_booker_name || '',
    'Salesman ID': transaction.salesman_id || '',
    'Salesman Name': transaction.salesman_name || '',
    'Quantity': transaction.quantity,
    'Unit Price': formatCurrency(transaction.unit_price),
    'Total Amount': formatCurrency(transaction.total_amount),
    'Discount Amount': formatCurrency(transaction.discount_amount),
    'Tax Amount': formatCurrency(transaction.tax_amount),
    'Final Amount': formatCurrency(transaction.final_amount),
    'Order Date': formatDate(transaction.order_date, options.dateFormat),
    'Delivery Date': transaction.delivery_date ? formatDate(transaction.delivery_date, options.dateFormat) : '',
    'Order Status': transaction.status.toUpperCase(),
    'Payment Status': transaction.payment_status.toUpperCase(),
    'Created Date': formatDate(transaction.created_at, options.dateFormat)
  }))
}

// CSV export functions
const exportToCSV = (data: any[], filename: string): void => {
  if (!data || data.length === 0) {
    throw new Error('No data to export')
  }

  const headers = Object.keys(data[0])
  const csvContent = [
    headers.join(','),
    ...data.map(row => 
      headers.map(header => {
        const value = row[header]
        // Escape commas and quotes in CSV
        if (typeof value === 'string' && (value.includes(',') || value.includes('"') || value.includes('\n'))) {
          return `"${value.replace(/"/g, '""')}"`
        }
        return value
      }).join(',')
    )
  ].join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  saveAs(blob, `${filename}.csv`)
}

// Excel export functions
const exportToExcel = (data: any[], filename: string): void => {
  if (!data || data.length === 0) {
    throw new Error('No data to export')
  }

  const worksheet = XLSX.utils.json_to_sheet(data)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Data')
  
  // Auto-size columns
  const colWidths = Object.keys(data[0]).map(key => {
    const maxLength = Math.max(
      key.length,
      ...data.map(row => String(row[key] || '').length)
    )
    return { wch: Math.min(maxLength + 2, 50) }
  })
  worksheet['!cols'] = colWidths

  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' })
  const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
  saveAs(blob, `${filename}.xlsx`)
}

// Multi-sheet Excel export
const exportMultiSheetExcel = (datasets: { [sheetName: string]: any[] }, filename: string): void => {
  const workbook = XLSX.utils.book_new()
  
  Object.entries(datasets).forEach(([sheetName, data]) => {
    if (data && data.length > 0) {
      const worksheet = XLSX.utils.json_to_sheet(data)
      
      // Auto-size columns
      const colWidths = Object.keys(data[0]).map(key => {
        const maxLength = Math.max(
          key.length,
          ...data.map(row => String(row[key] || '').length)
        )
        return { wch: Math.min(maxLength + 2, 50) }
      })
      worksheet['!cols'] = colWidths
      
      XLSX.utils.book_append_sheet(workbook, worksheet, sheetName)
    }
  })

  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' })
  const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
  saveAs(blob, `${filename}.xlsx`)
}

// Main export functions
export const exportCustomers = (customers: MockCustomer[], options: Partial<ExportOptions> = {}): void => {
  const opts = { ...defaultOptions, ...options }
  const formattedData = formatCustomerData(customers, opts)
  const filename = opts.filename || `customers_${new Date().toISOString().split('T')[0]}`
  
  if (opts.format === 'csv') {
    exportToCSV(formattedData, filename)
  } else {
    exportToExcel(formattedData, filename)
  }
}

export const exportProducts = (products: MockProduct[], options: Partial<ExportOptions> = {}): void => {
  const opts = { ...defaultOptions, ...options }
  const formattedData = formatProductData(products, opts)
  const filename = opts.filename || `products_${new Date().toISOString().split('T')[0]}`
  
  if (opts.format === 'csv') {
    exportToCSV(formattedData, filename)
  } else {
    exportToExcel(formattedData, filename)
  }
}

export const exportRoutes = (routes: MockRoute[], options: Partial<ExportOptions> = {}): void => {
  const opts = { ...defaultOptions, ...options }
  const formattedData = formatRouteData(routes, opts)
  const filename = opts.filename || `routes_${new Date().toISOString().split('T')[0]}`
  
  if (opts.format === 'csv') {
    exportToCSV(formattedData, filename)
  } else {
    exportToExcel(formattedData, filename)
  }
}

export const exportMasterRoutes = (masterRoutes: MockMasterRoute[], options: Partial<ExportOptions> = {}): void => {
  const opts = { ...defaultOptions, ...options }
  const formattedData = formatMasterRouteData(masterRoutes, opts)
  const filename = opts.filename || `master_routes_${new Date().toISOString().split('T')[0]}`
  
  if (opts.format === 'csv') {
    exportToCSV(formattedData, filename)
  } else {
    exportToExcel(formattedData, filename)
  }
}

export const exportUsers = (users: MockUser[], options: Partial<ExportOptions> = {}): void => {
  const opts = { ...defaultOptions, ...options }
  const formattedData = formatUserData(users, opts)
  const filename = opts.filename || `users_${new Date().toISOString().split('T')[0]}`
  
  if (opts.format === 'csv') {
    exportToCSV(formattedData, filename)
  } else {
    exportToExcel(formattedData, filename)
  }
}

export const exportTransactions = (transactions: MockTransaction[], options: Partial<ExportOptions> = {}): void => {
  const opts = { ...defaultOptions, ...options }
  const formattedData = formatTransactionData(transactions, opts)
  const filename = opts.filename || `transactions_${new Date().toISOString().split('T')[0]}`
  
  if (opts.format === 'csv') {
    exportToCSV(formattedData, filename)
  } else {
    exportToExcel(formattedData, filename)
  }
}

// Export all data in separate files
export const exportAllDataSeparate = (data: ExportData, format: ExportFormat = 'excel'): void => {
  const timestamp = new Date().toISOString().split('T')[0]
  const options = { format, includeHeaders: true, dateFormat: 'readable' as const }
  
  if (data.customers && data.customers.length > 0) {
    exportCustomers(data.customers, { ...options, filename: `customers_${timestamp}` })
  }
  
  if (data.products && data.products.length > 0) {
    exportProducts(data.products, { ...options, filename: `products_${timestamp}` })
  }
  
  if (data.routes && data.routes.length > 0) {
    exportRoutes(data.routes, { ...options, filename: `routes_${timestamp}` })
  }
  
  if (data.masterRoutes && data.masterRoutes.length > 0) {
    exportMasterRoutes(data.masterRoutes, { ...options, filename: `master_routes_${timestamp}` })
  }
  
  if (data.users && data.users.length > 0) {
    exportUsers(data.users, { ...options, filename: `users_${timestamp}` })
  }
  
  if (data.transactions && data.transactions.length > 0) {
    exportTransactions(data.transactions, { ...options, filename: `transactions_${timestamp}` })
  }
}

// Export all data in single Excel file with multiple sheets
export const exportAllDataCombined = (data: ExportData): void => {
  const timestamp = new Date().toISOString().split('T')[0]
  const options = { format: 'excel' as const, includeHeaders: true, dateFormat: 'readable' as const }
  
  const datasets: { [sheetName: string]: any[] } = {}
  
  if (data.customers && data.customers.length > 0) {
    datasets['Customers'] = formatCustomerData(data.customers, options)
  }
  
  if (data.products && data.products.length > 0) {
    datasets['Products'] = formatProductData(data.products, options)
  }
  
  if (data.routes && data.routes.length > 0) {
    datasets['Routes'] = formatRouteData(data.routes, options)
  }
  
  if (data.masterRoutes && data.masterRoutes.length > 0) {
    datasets['Master Routes'] = formatMasterRouteData(data.masterRoutes, options)
  }
  
  if (data.users && data.users.length > 0) {
    datasets['Users'] = formatUserData(data.users, options)
  }
  
  if (data.transactions && data.transactions.length > 0) {
    datasets['Transactions'] = formatTransactionData(data.transactions, options)
  }
  
  if (Object.keys(datasets).length > 0) {
    exportMultiSheetExcel(datasets, `all_data_${timestamp}`)
  }
}

// Generate CSV templates for import
export const generateCSVTemplate = (dataType: 'customers' | 'products' | 'routes' | 'masterRoutes' | 'users' | 'transactions'): void => {
  let headers: string[] = []
  let sampleData: any = {}
  
  switch (dataType) {
    case 'customers':
      headers = ['Customer ID', 'Company Name', 'Email', 'Phone', 'Address', 'Route ID', 'Channel', 'Sub Channel', 'Customer Class', 'Credit Limit', 'Payout Amount', 'Arrears Amount', 'Active']
      sampleData = {
        'Customer ID': '1',
        'Company Name': 'Sample Company Ltd',
        'Email': 'contact@sample.com',
        'Phone': '+92-300-1234567',
        'Address': '123 Sample Street, Lahore',
        'Route ID': '1',
        'Channel': 'Retail',
        'Sub Channel': 'General Store',
        'Customer Class': 'A',
        'Credit Limit': '500000',
        'Payout Amount': '0',
        'Arrears Amount': '0',
        'Active': 'Yes'
      }
      break
    case 'products':
      headers = ['Product ID', 'Product Name', 'SKU', 'Description', 'Category', 'Unit Price', 'Cost Price', 'Unit of Measure', 'Stock Quantity', 'Reorder Level', 'Active']
      sampleData = {
        'Product ID': '1',
        'Product Name': 'Sample Product',
        'SKU': 'SAM-001',
        'Description': 'Sample product description',
        'Category': 'Electronics',
        'Unit Price': '10000',
        'Cost Price': '8000',
        'Unit of Measure': 'pcs',
        'Stock Quantity': '100',
        'Reorder Level': '10',
        'Active': 'Yes'
      }
      break
    case 'routes':
      headers = ['Route ID', 'Route Name', 'Description', 'Master Route ID', 'Order Booker ID', 'Deliveryman ID', 'Active']
      sampleData = {
        'Route ID': '1',
        'Route Name': 'Route A - Sample Area',
        'Description': 'Sample route description',
        'Master Route ID': '1',
        'Order Booker ID': '1',
        'Deliveryman ID': '1',
        'Active': 'Yes'
      }
      break
    case 'masterRoutes':
      headers = ['Master Route ID', 'Master Route Name', 'Description', 'Region', 'Manager ID', 'Active']
      sampleData = {
        'Master Route ID': '1',
        'Master Route Name': 'Sample Region',
        'Description': 'Sample master route description',
        'Region': 'Lahore',
        'Manager ID': '1',
        'Active': 'Yes'
      }
      break
    case 'users':
      headers = ['User ID', 'Full Name', 'Email', 'Role', 'Phone', 'Address', 'Active']
      sampleData = {
        'User ID': '1',
        'Full Name': 'Sample User',
        'Email': 'user@sample.com',
        'Role': 'recovery_officer',
        'Phone': '+92-300-1234567',
        'Address': '123 Sample Street, Lahore',
        'Active': 'Yes'
      }
      break
    case 'transactions':
      headers = ['Transaction ID', 'Order Number', 'Customer ID', 'Product ID', 'Route ID', 'Quantity', 'Unit Price', 'Order Date', 'Order Status', 'Payment Status']
      sampleData = {
        'Transaction ID': '1',
        'Order Number': 'SO-2024-0001',
        'Customer ID': '1',
        'Product ID': '1',
        'Route ID': '1',
        'Quantity': '5',
        'Unit Price': '10000',
        'Order Date': '2024-01-01',
        'Order Status': 'confirmed',
        'Payment Status': 'pending'
      }
      break
  }
  
  const templateData = [sampleData]
  const filename = `${dataType}_template`
  exportToCSV(templateData, filename)
}

export default {
  exportCustomers,
  exportProducts,
  exportRoutes,
  exportMasterRoutes,
  exportUsers,
  exportTransactions,
  exportAllDataSeparate,
  exportAllDataCombined,
  generateCSVTemplate
}