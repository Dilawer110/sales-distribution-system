'use client'

import { useState } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Button } from '@/components/ui/Button'
import { formatCurrency } from '@/lib/utils'
import { useAuth, useRole } from '@/contexts/AuthContext'
import {
  generateAllMockData,
  MockCustomer,
  MockProduct,
  MockRoute,
  MockMasterRoute,
  MockUser,
  MockTransaction
} from '@/lib/mockDataGenerator'
import {
  exportAllDataSeparate,
  exportAllDataCombined,
  generateCSVTemplate,
  ExportData
} from '@/lib/exportUtils'
import {
  validateCustomerImport,
  validateProductImport,
  validateUserImport,
  ImportResult,
  ImportProgressTracker,
  ImportProgress
} from '@/lib/importUtils'
import {
  CircleStackIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ChartBarIcon,
  UsersIcon,
  CubeIcon,
  MapPinIcon,
  CurrencyDollarIcon,
  DocumentTextIcon,
  EyeIcon,
  TrashIcon,
  CloudArrowDownIcon,
  CloudArrowUpIcon,
  ExclamationTriangleIcon as WarningIcon,
  ShieldCheckIcon,
  DocumentDuplicateIcon,
  ClockIcon,
} from '@heroicons/react/24/outline'

interface GeneratedData {
  customers: MockCustomer[]
  products: MockProduct[]
  routes: MockRoute[]
  masterRoutes: MockMasterRoute[]
  users: MockUser[]
  transactions: MockTransaction[]
  summary: {
    totalCustomers: number
    totalProducts: number
    totalRoutes: number
    totalMasterRoutes: number
    totalUsers: number
    totalTransactions: number
    totalRevenue: number
    totalQuantity: number
  }
}

export default function DataManagementPage() {
  const { isAdmin, isManager } = useRole()
  const [generatedData, setGeneratedData] = useState<GeneratedData | null>(null)
  const [loading, setLoading] = useState(false)
  const [activeView, setActiveView] = useState<'summary' | 'customers' | 'products' | 'routes' | 'users' | 'transactions' | 'export' | 'import' | 'reset'>('summary')
  const [message, setMessage] = useState('')
  
  // Export states
  const [exportLoading, setExportLoading] = useState(false)
  const [exportFormat, setExportFormat] = useState<'excel' | 'csv'>('excel')
  const [exportType, setExportType] = useState<'separate' | 'combined'>('separate')
  
  // Import states
  const [importLoading, setImportLoading] = useState(false)
  const [importType, setImportType] = useState<'customers' | 'products' | 'users'>('customers')
  const [importFile, setImportFile] = useState<File | null>(null)
  const [importResult, setImportResult] = useState<ImportResult<any> | null>(null)
  const [importProgress, setImportProgress] = useState<ImportProgress | null>(null)
  
  // Master reset states
  const [resetLoading, setResetLoading] = useState(false)
  const [resetConfirmation, setResetConfirmation] = useState('')
  const [showResetDialog, setShowResetDialog] = useState(false)
  const [resetStep, setResetStep] = useState(0)
  
  // Security check
  const hasDataManagementAccess = isAdmin() || isManager()

  const generateData = async () => {
    try {
      setLoading(true)
      setMessage('Generating comprehensive mock data...')
      
      // Simulate some processing time
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      const data = generateAllMockData()
      setGeneratedData(data)
      setMessage(`Successfully generated ${data.summary.totalCustomers} customers, ${data.summary.totalProducts} products, ${data.summary.totalRoutes} routes, ${data.summary.totalMasterRoutes} master routes, ${data.summary.totalUsers} users, and ${data.summary.totalTransactions} transactions!`)
      
      setTimeout(() => setMessage(''), 5000)
    } catch (error) {
      console.error('Error generating data:', error)
      setMessage('Error generating mock data. Please try again.')
      setTimeout(() => setMessage(''), 5000)
    } finally {
      setLoading(false)
    }
  }

  const clearData = () => {
    if (confirm('Are you sure you want to clear all generated data? This action cannot be undone.')) {
      setGeneratedData(null)
      setActiveView('summary')
      setMessage('All generated data has been cleared.')
      setTimeout(() => setMessage(''), 3000)
    }
  }

  // Export functions
  const handleExportData = async () => {
    if (!generatedData || !hasDataManagementAccess) return
    
    try {
      setExportLoading(true)
      setMessage('Preparing data export...')
      
      const exportData: ExportData = {
        customers: generatedData.customers,
        products: generatedData.products,
        routes: generatedData.routes,
        masterRoutes: generatedData.masterRoutes,
        users: generatedData.users,
        transactions: generatedData.transactions
      }
      
      if (exportType === 'separate') {
        exportAllDataSeparate(exportData, exportFormat)
        setMessage(`Successfully exported all data as separate ${exportFormat.toUpperCase()} files!`)
      } else {
        exportAllDataCombined(exportData)
        setMessage('Successfully exported all data as combined Excel file!')
      }
      
      // Log export event
      console.log(`Data export completed: ${exportType} ${exportFormat} format`)
      
      setTimeout(() => setMessage(''), 5000)
    } catch (error) {
      console.error('Export error:', error)
      setMessage('Error exporting data. Please try again.')
      setTimeout(() => setMessage(''), 5000)
    } finally {
      setExportLoading(false)
    }
  }

  const handleDownloadTemplate = (dataType: 'customers' | 'products' | 'users') => {
    try {
      generateCSVTemplate(dataType)
      setMessage(`Downloaded ${dataType} template successfully!`)
      setTimeout(() => setMessage(''), 3000)
    } catch (error) {
      console.error('Template download error:', error)
      setMessage('Error downloading template. Please try again.')
      setTimeout(() => setMessage(''), 3000)
    }
  }

  // Import functions
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file && file.type === 'text/csv') {
      setImportFile(file)
      setImportResult(null)
      setImportProgress(null)
    } else {
      setMessage('Please select a valid CSV file.')
      setTimeout(() => setMessage(''), 3000)
    }
  }

  const handleImportData = async () => {
    if (!importFile || !hasDataManagementAccess) return
    
    try {
      setImportLoading(true)
      setMessage('Validating import data...')
      
      const fileContent = await importFile.text()
      let result: ImportResult<any>
      
      switch (importType) {
        case 'customers':
          result = validateCustomerImport(fileContent)
          break
        case 'products':
          result = validateProductImport(fileContent)
          break
        case 'users':
          result = validateUserImport(fileContent)
          break
        default:
          throw new Error('Invalid import type')
      }
      
      setImportResult(result)
      
      if (result.success) {
        setMessage(`Import validation successful! ${result.validRows} rows ready to import.`)
        // In a real implementation, you would save the data here
        console.log(`Import data validated for ${importType}:`, result.data)
      } else {
        setMessage(`Import validation failed. ${result.errors.length} errors found.`)
      }
      
      setTimeout(() => setMessage(''), 5000)
    } catch (error) {
      console.error('Import error:', error)
      setMessage('Error processing import file. Please check the format and try again.')
      setTimeout(() => setMessage(''), 5000)
    } finally {
      setImportLoading(false)
    }
  }

  // Master reset functions
  const initiateMasterReset = () => {
    if (!hasDataManagementAccess) {
      setMessage('You do not have permission to perform this operation.')
      setTimeout(() => setMessage(''), 3000)
      return
    }
    
    setShowResetDialog(true)
    setResetStep(0)
    setResetConfirmation('')
  }

  const confirmMasterReset = async () => {
    if (resetConfirmation !== 'DELETE ALL DATA' || !hasDataManagementAccess) {
      setMessage('Please type "DELETE ALL DATA" exactly to confirm.')
      setTimeout(() => setMessage(''), 3000)
      return
    }
    
    try {
      setResetLoading(true)
      setMessage('Performing master reset...')
      
      // Simulate reset process
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Clear all data
      setGeneratedData(null)
      setImportResult(null)
      setImportProgress(null)
      setImportFile(null)
      
      // Log reset event for audit
      const resetEvent = {
        timestamp: new Date().toISOString(),
        action: 'MASTER_RESET',
        user: 'current_user', // In real implementation, get from auth context
        affectedTables: ['customers', 'products', 'routes', 'master_routes', 'users', 'transactions']
      }
      console.log('Master reset performed:', resetEvent)
      
      setMessage('Master reset completed successfully. All data has been permanently deleted.')
      setShowResetDialog(false)
      setActiveView('summary')
      
      setTimeout(() => setMessage(''), 5000)
    } catch (error) {
      console.error('Reset error:', error)
      setMessage('Error performing master reset. Please try again.')
      setTimeout(() => setMessage(''), 5000)
    } finally {
      setResetLoading(false)
    }
  }

  const cancelMasterReset = () => {
    setShowResetDialog(false)
    setResetStep(0)
    setResetConfirmation('')
  }

  const exportData = (dataType: string) => {
    if (!generatedData) return
    
    let dataToExport: any
    let filename = ''
    
    switch (dataType) {
      case 'customers':
        dataToExport = generatedData.customers
        filename = 'mock_customers.json'
        break
      case 'products':
        dataToExport = generatedData.products
        filename = 'mock_products.json'
        break
      case 'routes':
        dataToExport = generatedData.routes
        filename = 'mock_routes.json'
        break
      case 'users':
        dataToExport = generatedData.users
        filename = 'mock_users.json'
        break
      case 'transactions':
        dataToExport = generatedData.transactions
        filename = 'mock_transactions.json'
        break
      case 'all':
        dataToExport = generatedData
        filename = 'all_mock_data.json'
        break
    }
    
    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    
    setMessage(`Exported ${dataType} data to ${filename}`)
    setTimeout(() => setMessage(''), 3000)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      case 'confirmed': return 'bg-blue-100 text-blue-800'
      case 'shipped': return 'bg-purple-100 text-purple-800'
      case 'delivered': return 'bg-green-100 text-green-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      case 'paid': return 'bg-green-100 text-green-800'
      case 'partial': return 'bg-yellow-100 text-yellow-800'
      case 'overdue': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <DashboardLayout
      title="Data Management & Testing"
      subtitle="Generate comprehensive mock data for testing all system functionalities"
    >
      <div className="space-y-6">
        {/* Message */}
        {message && (
          <div className={`p-4 rounded-md ${
            message.includes('Error') ? 'bg-red-50 text-red-800' : 
            message.includes('Successfully') ? 'bg-green-50 text-green-800' : 
            'bg-blue-50 text-blue-800'
          }`}>
            <div className="flex items-center">
              {message.includes('Error') ? (
                <ExclamationTriangleIcon className="h-5 w-5 mr-2" />
              ) : message.includes('Successfully') ? (
                <CheckCircleIcon className="h-5 w-5 mr-2" />
              ) : (
                <CircleStackIcon className="h-5 w-5 mr-2" />
              )}
              {message}
            </div>
          </div>
        )}

        {/* Control Panel */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-medium text-gray-900">Mock Data Generator</h3>
              <p className="text-sm text-gray-500 mt-1">
                Generate realistic test data including customers, products, routes, users, and transactions
              </p>
            </div>
            <div className="flex space-x-3">
              {generatedData && (
                <>
                  <Button variant="outline" onClick={() => exportData('all')}>
                    <DocumentTextIcon className="h-4 w-4 mr-2" />
                    Export All
                  </Button>
                  <Button variant="outline" onClick={clearData}>
                    <TrashIcon className="h-4 w-4 mr-2" />
                    Clear Data
                  </Button>
                </>
              )}
              <Button onClick={generateData} disabled={loading}>
                {loading ? (
                  <ArrowPathIcon className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <CircleStackIcon className="h-4 w-4 mr-2" />
                )}
                {loading ? 'Generating...' : generatedData ? 'Regenerate Data' : 'Generate Mock Data'}
              </Button>
            </div>
          </div>
        </div>

        {/* Data Summary */}
        {generatedData && (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0 p-3 rounded-md bg-blue-500">
                    <UsersIcon className="h-6 w-6 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Customers</p>
                    <p className="text-2xl font-semibold text-gray-900">{generatedData.summary.totalCustomers}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0 p-3 rounded-md bg-green-500">
                    <CubeIcon className="h-6 w-6 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Products</p>
                    <p className="text-2xl font-semibold text-gray-900">{generatedData.summary.totalProducts}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0 p-3 rounded-md bg-purple-500">
                    <MapPinIcon className="h-6 w-6 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Routes</p>
                    <p className="text-2xl font-semibold text-gray-900">{generatedData.summary.totalRoutes}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0 p-3 rounded-md bg-yellow-500">
                    <CurrencyDollarIcon className="h-6 w-6 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Total Revenue</p>
                    <p className="text-2xl font-semibold text-gray-900">{formatCurrency(generatedData.summary.totalRevenue)}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Additional Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h4 className="font-medium text-gray-900 mb-3">System Overview</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Master Routes:</span>
                    <span className="font-medium">{generatedData.summary.totalMasterRoutes}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Users:</span>
                    <span className="font-medium">{generatedData.summary.totalUsers}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Transactions:</span>
                    <span className="font-medium">{generatedData.summary.totalTransactions}</span>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow p-6">
                <h4 className="font-medium text-gray-900 mb-3">Performance Metrics</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Quantity:</span>
                    <span className="font-medium">{generatedData.summary.totalQuantity.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Avg Order Value:</span>
                    <span className="font-medium">{formatCurrency(generatedData.summary.totalRevenue / generatedData.summary.totalTransactions)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Customers per Route:</span>
                    <span className="font-medium">{(generatedData.summary.totalCustomers / generatedData.summary.totalRoutes).toFixed(1)}</span>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow p-6">
                <h4 className="font-medium text-gray-900 mb-3">Data Quality</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Active Customers:</span>
                    <span className="font-medium">{generatedData.customers.filter(c => c.is_active).length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Active Products:</span>
                    <span className="font-medium">{generatedData.products.filter(p => p.is_active).length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Active Routes:</span>
                    <span className="font-medium">{generatedData.routes.filter(r => r.is_active).length}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Data Management Tabs */}
            <div className="bg-white rounded-lg shadow">
              <div className="border-b border-gray-200">
                <nav className="-mb-px flex space-x-8 px-6 overflow-x-auto" aria-label="Tabs">
                  {[
                    { id: 'summary', name: 'Summary', icon: ChartBarIcon },
                    { id: 'customers', name: 'Customers', icon: UsersIcon },
                    { id: 'products', name: 'Products', icon: CubeIcon },
                    { id: 'routes', name: 'Routes', icon: MapPinIcon },
                    { id: 'users', name: 'Users', icon: UsersIcon },
                    { id: 'transactions', name: 'Transactions', icon: CurrencyDollarIcon },
                    { id: 'export', name: 'Export Data', icon: CloudArrowDownIcon, requiresAuth: true },
                    { id: 'import', name: 'Import Data', icon: CloudArrowUpIcon, requiresAuth: true },
                    { id: 'reset', name: 'Master Reset', icon: WarningIcon, requiresAuth: true, adminOnly: true },
                  ].map((tab) => {
                    const Icon = tab.icon
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveView(tab.id as any)}
                        className={`group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm ${
                          activeView === tab.id
                            ? 'border-blue-500 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        }`}
                      >
                        <Icon className={`-ml-0.5 mr-2 h-5 w-5 ${
                          activeView === tab.id ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-500'
                        }`} />
                        {tab.name}
                        {tab.requiresAuth && (
                          <ShieldCheckIcon className="ml-1 h-3 w-3 text-orange-500" title="Requires Admin/Manager Access" />
                        )}
                        {tab.adminOnly && (
                          <WarningIcon className="ml-1 h-3 w-3 text-red-500" title="Admin Only" />
                        )}
                      </button>
                    )
                  })}
                </nav>
              </div>

              <div className="p-6">
                {/* Summary View */}
                {activeView === 'summary' && (
                  <div className="space-y-6">
                    <h3 className="text-lg font-medium text-gray-900">Generated Data Summary</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="bg-gray-50 rounded-lg p-4">
                        <h4 className="font-medium text-gray-900 mb-3">Customer Distribution</h4>
                        <div className="space-y-2 text-sm">
                          {['A', 'B', 'C', 'D'].map(cls => {
                            const count = generatedData.customers.filter(c => c.customer_class === cls).length
                            return (
                              <div key={cls} className="flex justify-between">
                                <span className="text-gray-600">Class {cls}:</span>
                                <span className="font-medium">{count} customers</span>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                      
                      <div className="bg-gray-50 rounded-lg p-4">
                        <h4 className="font-medium text-gray-900 mb-3">Product Categories</h4>
                        <div className="space-y-2 text-sm">
                          {Array.from(new Set(generatedData.products.map(p => p.category))).slice(0, 4).map(category => {
                            const count = generatedData.products.filter(p => p.category === category).length
                            return (
                              <div key={category} className="flex justify-between">
                                <span className="text-gray-600">{category}:</span>
                                <span className="font-medium">{count} products</span>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-blue-50 rounded-lg p-4">
                      <h4 className="font-medium text-gray-900 mb-2">Testing Recommendations</h4>
                      <ul className="text-sm text-gray-700 space-y-1">
                        <li>• Test customer clustering with different channel and class combinations</li>
                        <li>• Verify route formation with minimum 5-customer validation</li>
                        <li>• Test sales order creation with various customer-product combinations</li>
                        <li>• Validate reporting functionality with generated transaction data</li>
                        <li>• Test user role assignments and permissions with different user types</li>
                      </ul>
                    </div>
                  </div>
                )}

                {/* Customers View */}
                {activeView === 'customers' && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-medium text-gray-900">Generated Customers ({generatedData.customers.length})</h3>
                      <Button variant="outline" onClick={() => exportData('customers')}>
                        <DocumentTextIcon className="h-4 w-4 mr-2" />
                        Export Customers
                      </Button>
                    </div>
                    
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Channel</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Class</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Credit Limit</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {generatedData.customers.slice(0, 20).map((customer) => (
                            <tr key={customer.id} className="hover:bg-gray-50">
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div>
                                  <div className="text-sm font-medium text-gray-900">{customer.name}</div>
                                  <div className="text-sm text-gray-500">{customer.address}</div>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm text-gray-900">{customer.email}</div>
                                <div className="text-sm text-gray-500">{customer.phone}</div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm text-gray-900">{customer.channel}</div>
                                <div className="text-sm text-gray-500">{customer.sub_channel}</div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                  customer.customer_class === 'A' ? 'bg-green-100 text-green-800' :
                                  customer.customer_class === 'B' ? 'bg-blue-100 text-blue-800' :
                                  customer.customer_class === 'C' ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-gray-100 text-gray-800'
                                }`}>
                                  {customer.customer_class}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                {formatCurrency(customer.credit_limit)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                  customer.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                }`}>
                                  {customer.is_active ? 'Active' : 'Inactive'}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {generatedData.customers.length > 20 && (
                      <p className="text-sm text-gray-500 text-center">
                        Showing first 20 of {generatedData.customers.length} customers. Export to view all.
                      </p>
                    )}
                  </div>
                )}

                {/* Products View */}
                {activeView === 'products' && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-medium text-gray-900">Generated Products ({generatedData.products.length})</h3>
                      <Button variant="outline" onClick={() => exportData('products')}>
                        <DocumentTextIcon className="h-4 w-4 mr-2" />
                        Export Products
                      </Button>
                    </div>
                    
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {generatedData.products.slice(0, 15).map((product) => (
                            <tr key={product.id} className="hover:bg-gray-50">
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div>
                                  <div className="text-sm font-medium text-gray-900">{product.name}</div>
                                  <div className="text-sm text-gray-500">{product.sku}</div>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {product.category}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                {formatCurrency(product.unit_price)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`text-sm font-medium ${
                                  product.stock_quantity <= product.reorder_level ? 'text-red-600' : 'text-gray-900'
                                }`}>
                                  {product.stock_quantity} {product.unit_of_measure}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                  product.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                }`}>
                                  {product.is_active ? 'Active' : 'Inactive'}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {generatedData.products.length > 15 && (
                      <p className="text-sm text-gray-500 text-center">
                        Showing first 15 of {generatedData.products.length} products. Export to view all.
                      </p>
                    )}
                  </div>
                )}

                {/* Routes View */}
                {activeView === 'routes' && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-medium text-gray-900">Generated Routes ({generatedData.routes.length})</h3>
                      <Button variant="outline" onClick={() => exportData('routes')}>
                        <DocumentTextIcon className="h-4 w-4 mr-2" />
                        Export Routes
                      </Button>
                    </div>
                    
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Route</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Master Route</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order Booker</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Salesman</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customers</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {generatedData.routes.map((route) => (
                            <tr key={route.id} className="hover:bg-gray-50">
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div>
                                  <div className="text-sm font-medium text-gray-900">{route.name}</div>
                                  <div className="text-sm text-gray-500">{route.description}</div>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {route.master_route_name}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {route.order_booker_name}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {route.salesman_name}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {route.customer_count}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                  route.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                }`}>
                                  {route.is_active ? 'Active' : 'Inactive'}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Users View */}
                {activeView === 'users' && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-medium text-gray-900">Generated Users ({generatedData.users.length})</h3>
                      <Button variant="outline" onClick={() => exportData('users')}>
                        <DocumentTextIcon className="h-4 w-4 mr-2" />
                        Export Users
                      </Button>
                    </div>
                    
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {generatedData.users.map((user) => (
                            <tr key={user.id} className="hover:bg-gray-50">
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div>
                                  <div className="text-sm font-medium text-gray-900">{user.full_name}</div>
                                  <div className="text-sm text-gray-500">{user.email}</div>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                  user.role === 'admin' ? 'bg-red-100 text-red-800' :
                                  user.role === 'manager' ? 'bg-purple-100 text-purple-800' :
                                  user.role === 'order_booker' ? 'bg-blue-100 text-blue-800' :
                                  user.role === 'deliveryman' ? 'bg-green-100 text-green-800' :
                                  'bg-gray-100 text-gray-800'
                                }`}>
                                  {user.role.replace('_', ' ').toUpperCase()}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm text-gray-900">{user.phone}</div>
                                <div className="text-sm text-gray-500">{user.address}</div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                  user.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                }`}>
                                  {user.is_active ? 'Active' : 'Inactive'}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Transactions View */}
                {activeView === 'transactions' && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-medium text-gray-900">Generated Transactions ({generatedData.transactions.length})</h3>
                      <Button variant="outline" onClick={() => exportData('transactions')}>
                        <DocumentTextIcon className="h-4 w-4 mr-2" />
                        Export Transactions
                      </Button>
                    </div>
                    
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {generatedData.transactions.slice(0, 25).map((transaction) => (
                            <tr key={transaction.id} className="hover:bg-gray-50">
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div>
                                  <div className="text-sm font-medium text-gray-900">{transaction.order_number}</div>
                                  <div className="text-sm text-gray-500">{new Date(transaction.order_date).toLocaleDateString()}</div>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm text-gray-900">{transaction.customer_name}</div>
                                <div className="text-sm text-gray-500">{transaction.route_name}</div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {transaction.product_name}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {transaction.quantity}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                {formatCurrency(transaction.final_amount)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="space-y-1">
                                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(transaction.status)}`}>
                                    {transaction.status.toUpperCase()}
                                  </span>
                                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(transaction.payment_status)}`}>
                                    {transaction.payment_status.toUpperCase()}
                                  </span>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {generatedData.transactions.length > 25 && (
                      <p className="text-sm text-gray-500 text-center">
                        Showing first 25 of {generatedData.transactions.length} transactions. Export to view all.
                      </p>
                    )}
                  </div>
                )}

                {/* Export Data Tab */}
                {activeView === 'export' && (
                  <div className="space-y-6">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-medium text-gray-900">Export Data</h3>
                      <div className="flex items-center space-x-2 text-sm text-gray-500">
                        <ShieldCheckIcon className="h-4 w-4" />
                        <span>Admin/Manager Access Required</span>
                      </div>
                    </div>
                    
                    {!generatedData ? (
                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                        <div className="flex items-center">
                          <WarningIcon className="h-6 w-6 text-yellow-600 mr-3" />
                          <div>
                            <h4 className="font-medium text-yellow-800">No Data Available</h4>
                            <p className="text-yellow-700 mt-1">Please generate mock data first before exporting.</p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {/* Export Options */}
                        <div className="bg-gray-50 rounded-lg p-6">
                          <h4 className="font-medium text-gray-900 mb-4">Export Configuration</h4>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">Export Format</label>
                              <div className="space-y-2">
                                <label className="flex items-center">
                                  <input
                                    type="radio"
                                    name="exportFormat"
                                    value="excel"
                                    checked={exportFormat === 'excel'}
                                    onChange={(e) => setExportFormat(e.target.value as 'excel' | 'csv')}
                                    className="mr-2"
                                  />
                                  <span className="text-sm">Excel (.xlsx) - Recommended</span>
                                </label>
                                <label className="flex items-center">
                                  <input
                                    type="radio"
                                    name="exportFormat"
                                    value="csv"
                                    checked={exportFormat === 'csv'}
                                    onChange={(e) => setExportFormat(e.target.value as 'excel' | 'csv')}
                                    className="mr-2"
                                  />
                                  <span className="text-sm">CSV - Universal compatibility</span>
                                </label>
                              </div>
                            </div>
                            
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">Export Type</label>
                              <div className="space-y-2">
                                <label className="flex items-center">
                                  <input
                                    type="radio"
                                    name="exportType"
                                    value="separate"
                                    checked={exportType === 'separate'}
                                    onChange={(e) => setExportType(e.target.value as 'separate' | 'combined')}
                                    className="mr-2"
                                  />
                                  <span className="text-sm">Separate files for each table</span>
                                </label>
                                <label className="flex items-center">
                                  <input
                                    type="radio"
                                    name="exportType"
                                    value="combined"
                                    checked={exportType === 'combined'}
                                    onChange={(e) => setExportType(e.target.value as 'separate' | 'combined')}
                                    className="mr-2"
                                  />
                                  <span className="text-sm">Single Excel file with multiple sheets</span>
                                </label>
                              </div>
                            </div>
                          </div>
                          
                          <div className="mt-6">
                            <Button
                              onClick={handleExportData}
                              disabled={exportLoading || !hasDataManagementAccess}
                              className="w-full md:w-auto"
                            >
                              {exportLoading ? (
                                <ArrowPathIcon className="h-4 w-4 mr-2 animate-spin" />
                              ) : (
                                <CloudArrowDownIcon className="h-4 w-4 mr-2" />
                              )}
                              {exportLoading ? 'Exporting...' : 'Export All Data'}
                            </Button>
                          </div>
                        </div>
                        
                        {/* Export Summary */}
                        <div className="bg-blue-50 rounded-lg p-6">
                          <h4 className="font-medium text-gray-900 mb-3">Export Summary</h4>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                            <div>
                              <span className="text-gray-600">Customers:</span>
                              <span className="ml-2 font-medium">{generatedData.customers.length}</span>
                            </div>
                            <div>
                              <span className="text-gray-600">Products:</span>
                              <span className="ml-2 font-medium">{generatedData.products.length}</span>
                            </div>
                            <div>
                              <span className="text-gray-600">Routes:</span>
                              <span className="ml-2 font-medium">{generatedData.routes.length}</span>
                            </div>
                            <div>
                              <span className="text-gray-600">Master Routes:</span>
                              <span className="ml-2 font-medium">{generatedData.masterRoutes.length}</span>
                            </div>
                            <div>
                              <span className="text-gray-600">Users:</span>
                              <span className="ml-2 font-medium">{generatedData.users.length}</span>
                            </div>
                            <div>
                              <span className="text-gray-600">Transactions:</span>
                              <span className="ml-2 font-medium">{generatedData.transactions.length}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Import Data Tab */}
                {activeView === 'import' && (
                  <div className="space-y-6">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-medium text-gray-900">Import Data</h3>
                      <div className="flex items-center space-x-2 text-sm text-gray-500">
                        <ShieldCheckIcon className="h-4 w-4" />
                        <span>Admin/Manager Access Required</span>
                      </div>
                    </div>
                    
                    <div className="space-y-6">
                      {/* Import Instructions */}
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                        <h4 className="font-medium text-blue-900 mb-2">Import Instructions</h4>
                        <ul className="text-sm text-blue-800 space-y-1">
                          <li>• Download the CSV template for your data type</li>
                          <li>• Fill in your data following the template format</li>
                          <li>• Upload the completed CSV file for validation</li>
                          <li>• Review validation results before final import</li>
                        </ul>
                      </div>
                      
                      {/* Template Downloads */}
                      <div className="bg-gray-50 rounded-lg p-6">
                        <h4 className="font-medium text-gray-900 mb-4">Download CSV Templates</h4>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {[
                            { type: 'customers', name: 'Customers Template', icon: UsersIcon },
                            { type: 'products', name: 'Products Template', icon: CubeIcon },
                            { type: 'users', name: 'Users Template', icon: UsersIcon },
                          ].map((template) => {
                            const Icon = template.icon
                            return (
                              <Button
                                key={template.type}
                                variant="outline"
                                onClick={() => handleDownloadTemplate(template.type as any)}
                                className="flex items-center justify-center p-4"
                              >
                                <Icon className="h-5 w-5 mr-2" />
                                {template.name}
                              </Button>
                            )
                          })}
                        </div>
                      </div>
                      
                      {/* Import Configuration */}
                      <div className="bg-gray-50 rounded-lg p-6">
                        <h4 className="font-medium text-gray-900 mb-4">Import Configuration</h4>
                        
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Data Type</label>
                            <select
                              value={importType}
                              onChange={(e) => setImportType(e.target.value as any)}
                              className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                              <option value="customers">Customers</option>
                              <option value="products">Products</option>
                              <option value="users">Users</option>
                            </select>
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">CSV File</label>
                            <input
                              type="file"
                              accept=".csv"
                              onChange={handleFileUpload}
                              className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                            />
                            {importFile && (
                              <p className="mt-2 text-sm text-gray-600">
                                Selected: {importFile.name} ({(importFile.size / 1024).toFixed(1)} KB)
                              </p>
                            )}
                          </div>
                          
                          <div className="flex space-x-3">
                            <Button
                              onClick={handleImportData}
                              disabled={!importFile || importLoading || !hasDataManagementAccess}
                            >
                              {importLoading ? (
                                <ArrowPathIcon className="h-4 w-4 mr-2 animate-spin" />
                              ) : (
                                <CloudArrowUpIcon className="h-4 w-4 mr-2" />
                              )}
                              {importLoading ? 'Validating...' : 'Validate Import'}
                            </Button>
                          </div>
                        </div>
                      </div>
                      
                      {/* Import Results */}
                      {importResult && (
                        <div className="bg-white border rounded-lg p-6">
                          <h4 className="font-medium text-gray-900 mb-4">Import Validation Results</h4>
                          
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                            <div className="bg-blue-50 rounded-lg p-4">
                              <div className="text-2xl font-bold text-blue-600">{importResult.totalRows}</div>
                              <div className="text-sm text-blue-800">Total Rows</div>
                            </div>
                            <div className="bg-green-50 rounded-lg p-4">
                              <div className="text-2xl font-bold text-green-600">{importResult.validRows}</div>
                              <div className="text-sm text-green-800">Valid Rows</div>
                            </div>
                            <div className="bg-red-50 rounded-lg p-4">
                              <div className="text-2xl font-bold text-red-600">{importResult.errors.length}</div>
                              <div className="text-sm text-red-800">Errors</div>
                            </div>
                          </div>
                          
                          {importResult.errors.length > 0 && (
                            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                              <h5 className="font-medium text-red-900 mb-2">Validation Errors</h5>
                              <div className="max-h-40 overflow-y-auto">
                                {importResult.errors.slice(0, 10).map((error, index) => (
                                  <div key={index} className="text-sm text-red-800 mb-1">
                                    Row {error.row}: {error.field} - {error.message}
                                  </div>
                                ))}
                                {importResult.errors.length > 10 && (
                                  <div className="text-sm text-red-600 mt-2">
                                    ... and {importResult.errors.length - 10} more errors
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                          
                          {importResult.warnings.length > 0 && (
                            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mt-4">
                              <h5 className="font-medium text-yellow-900 mb-2">Warnings</h5>
                              <div className="max-h-32 overflow-y-auto">
                                {importResult.warnings.slice(0, 5).map((warning, index) => (
                                  <div key={index} className="text-sm text-yellow-800 mb-1">
                                    Row {warning.row}: {warning.field} - {warning.message}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Master Reset Tab */}
                {activeView === 'reset' && (
                  <div className="space-y-6">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-medium text-gray-900">Master Reset</h3>
                      <div className="flex items-center space-x-2 text-sm text-red-600">
                        <WarningIcon className="h-4 w-4" />
                        <span>Admin Access Only</span>
                      </div>
                    </div>
                    
                    {!isAdmin() ? (
                      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                        <div className="flex items-center">
                          <WarningIcon className="h-6 w-6 text-red-600 mr-3" />
                          <div>
                            <h4 className="font-medium text-red-800">Access Denied</h4>
                            <p className="text-red-700 mt-1">Only administrators can perform master reset operations.</p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {/* Warning */}
                        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                          <div className="flex items-start">
                            <WarningIcon className="h-6 w-6 text-red-600 mr-3 mt-0.5" />
                            <div>
                              <h4 className="font-medium text-red-800">⚠️ DANGER ZONE ⚠️</h4>
                              <p className="text-red-700 mt-1">
                                Master Reset will permanently delete ALL data including:
                              </p>
                              <ul className="text-red-700 mt-2 ml-4 list-disc">
                                <li>All customer records</li>
                                <li>All product information</li>
                                <li>All route details</li>
                                <li>All user accounts (except current admin)</li>
                                <li>All transaction history</li>
                              </ul>
                              <p className="text-red-800 font-medium mt-3">
                                This action cannot be undone!
                              </p>
                            </div>
                          </div>
                        </div>
                        
                        {/* Current Data Summary */}
                        {generatedData && (
                          <div className="bg-gray-50 rounded-lg p-6">
                            <h4 className="font-medium text-gray-900 mb-3">Current Data Summary</h4>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                              <div className="flex justify-between">
                                <span className="text-gray-600">Customers:</span>
                                <span className="font-medium text-red-600">{generatedData.customers.length}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600">Products:</span>
                                <span className="font-medium text-red-600">{generatedData.products.length}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600">Routes:</span>
                                <span className="font-medium text-red-600">{generatedData.routes.length}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600">Master Routes:</span>
                                <span className="font-medium text-red-600">{generatedData.masterRoutes.length}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600">Users:</span>
                                <span className="font-medium text-red-600">{generatedData.users.length}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600">Transactions:</span>
                                <span className="font-medium text-red-600">{generatedData.transactions.length}</span>
                              </div>
                            </div>
                          </div>
                        )}
                        
                        {/* Reset Button */}
                        <div className="bg-white border-2 border-red-200 rounded-lg p-6">
                          <h4 className="font-medium text-gray-900 mb-4">Initiate Master Reset</h4>
                          <p className="text-gray-600 mb-4">
                            This operation requires multiple confirmations and will be logged for audit purposes.
                          </p>
                          <Button
                            onClick={initiateMasterReset}
                            variant="outline"
                            className="border-red-300 text-red-700 hover:bg-red-50"
                            disabled={resetLoading}
                          >
                            <WarningIcon className="h-4 w-4 mr-2" />
                            Initiate Master Reset
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
            
            {/* Master Reset Confirmation Dialog */}
            {showResetDialog && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                  <div className="flex items-center mb-4">
                    <WarningIcon className="h-6 w-6 text-red-600 mr-3" />
                    <h3 className="text-lg font-medium text-gray-900">Confirm Master Reset</h3>
                  </div>
                  
                  <div className="mb-6">
                    <p className="text-gray-700 mb-4">
                      To confirm this destructive action, please type <strong>"DELETE ALL DATA"</strong> exactly:
                    </p>
                    <input
                      type="text"
                      value={resetConfirmation}
                      onChange={(e) => setResetConfirmation(e.target.value)}
                      placeholder="Type: DELETE ALL DATA"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                    />
                  </div>
                  
                  <div className="flex space-x-3">
                    <Button
                      onClick={cancelMasterReset}
                      variant="outline"
                      className="flex-1"
                      disabled={resetLoading}
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={confirmMasterReset}
                      className="flex-1 bg-red-600 hover:bg-red-700"
                      disabled={resetConfirmation !== 'DELETE ALL DATA' || resetLoading}
                    >
                      {resetLoading ? (
                        <ArrowPathIcon className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <TrashIcon className="h-4 w-4 mr-2" />
                      )}
                      {resetLoading ? 'Resetting...' : 'Confirm Reset'}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  )
}