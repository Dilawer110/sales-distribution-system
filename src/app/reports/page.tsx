'use client'

import { useState, useEffect } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { supabase } from '@/lib/supabase'
import { formatCurrency, exportToCSV } from '@/lib/utils'
import {
  DocumentChartBarIcon,
  ArrowDownTrayIcon,
  CalendarIcon,
  ChartBarIcon,
  CurrencyDollarIcon,
  UsersIcon,
  CubeIcon,
  BuildingStorefrontIcon,
} from '@heroicons/react/24/outline'

interface ReportData {
  id: string
  name: string
  value: number | string
  change?: number
  period?: string
}

interface SalesReportItem {
  period: string
  sales_amount: number
  orders_count: number
  customers_count: number
}

interface InventoryReportItem {
  product_name: string
  sku: string
  quantity_on_hand: number
  stock_value: number
  reorder_level: number
  status: string
}

interface CustomerReportItem {
  customer_name: string
  total_orders: number
  total_amount: number
  last_order_date: string
  status: string
}

interface ProductReportItem {
  product_name: string
  sku: string
  category: string
  unit_price: number
  cost_price: number
  profit_margin: number
}

export default function ReportsPage() {
  const [activeReport, setActiveReport] = useState<string>('sales')
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0],
  })
  const [loading, setLoading] = useState(false)
  const [reportData, setReportData] = useState<any[]>([])
  const [summaryStats, setSummaryStats] = useState<ReportData[]>([])

  useEffect(() => {
    generateReport(activeReport)
  }, [activeReport, dateRange])

  const generateReport = async (reportType: string) => {
    setLoading(true)
    
    try {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
      if (supabaseUrl.includes('placeholder')) {
        // Mock data for development
        await generateMockReport(reportType)
        setLoading(false)
        return
      }

      // Real Supabase implementation would go here
      switch (reportType) {
        case 'sales':
          await generateSalesReport()
          break
        case 'inventory':
          await generateInventoryReport()
          break
        case 'customers':
          await generateCustomerReport()
          break
        case 'products':
          await generateProductReport()
          break
        case 'receivables':
          await generateReceivablesReport()
          break
        default:
          break
      }
    } catch (error) {
      console.error('Error generating report:', error)
    } finally {
      setLoading(false)
    }
  }

  const generateMockReport = async (reportType: string) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    switch (reportType) {
      case 'sales':
        const salesData: SalesReportItem[] = [
          { period: '2024-01-01', sales_amount: 250000, orders_count: 15, customers_count: 8 },
          { period: '2024-01-02', sales_amount: 180000, orders_count: 12, customers_count: 6 },
          { period: '2024-01-03', sales_amount: 320000, orders_count: 18, customers_count: 10 },
          { period: '2024-01-04', sales_amount: 290000, orders_count: 16, customers_count: 9 },
          { period: '2024-01-05', sales_amount: 410000, orders_count: 22, customers_count: 12 },
        ]
        setReportData(salesData)
        setSummaryStats([
          { id: '1', name: 'Total Sales', value: formatCurrency(1450000), change: 12.5 },
          { id: '2', name: 'Total Orders', value: '83', change: 8.3 },
          { id: '3', name: 'Average Order Value', value: formatCurrency(17470), change: 4.2 },
          { id: '4', name: 'Active Customers', value: '45', change: 15.2 },
        ])
        break

      case 'inventory':
        const inventoryData: InventoryReportItem[] = [
          { product_name: 'Laptop Computer', sku: 'LAP-001', quantity_on_hand: 15, stock_value: 900000, reorder_level: 5, status: 'In Stock' },
          { product_name: 'Office Chair', sku: 'CHR-001', quantity_on_hand: 8, stock_value: 96000, reorder_level: 10, status: 'Low Stock' },
          { product_name: 'Printer Paper', sku: 'PPR-001', quantity_on_hand: 120, stock_value: 48000, reorder_level: 50, status: 'In Stock' },
          { product_name: 'Desk Lamp', sku: 'DLM-001', quantity_on_hand: 0, stock_value: 0, reorder_level: 15, status: 'Out of Stock' },
        ]
        setReportData(inventoryData)
        setSummaryStats([
          { id: '1', name: 'Total Stock Value', value: formatCurrency(1044000) },
          { id: '2', name: 'Products in Stock', value: '3' },
          { id: '3', name: 'Low Stock Items', value: '1' },
          { id: '4', name: 'Out of Stock', value: '1' },
        ])
        break

      case 'customers':
        const customerData: CustomerReportItem[] = [
          { customer_name: 'ABC Electronics Ltd', total_orders: 12, total_amount: 450000, last_order_date: '2024-01-05', status: 'Active' },
          { customer_name: 'XYZ Trading Company', total_orders: 8, total_amount: 280000, last_order_date: '2024-01-03', status: 'Active' },
          { customer_name: 'Tech Solutions Pvt Ltd', total_orders: 15, total_amount: 720000, last_order_date: '2024-01-04', status: 'Active' },
          { customer_name: 'Office Supplies Inc', total_orders: 5, total_amount: 125000, last_order_date: '2023-12-15', status: 'Inactive' },
        ]
        setReportData(customerData)
        setSummaryStats([
          { id: '1', name: 'Total Customers', value: '4' },
          { id: '2', name: 'Active Customers', value: '3' },
          { id: '3', name: 'Total Revenue', value: formatCurrency(1575000) },
          { id: '4', name: 'Average Customer Value', value: formatCurrency(393750) },
        ])
        break

      case 'products':
        const productData: ProductReportItem[] = [
          { product_name: 'Laptop Computer', sku: 'LAP-001', category: 'Electronics', unit_price: 75000, cost_price: 60000, profit_margin: ((75000 - 60000) / 75000) * 100 },
          { product_name: 'Office Chair', sku: 'CHR-001', category: 'Furniture', unit_price: 15000, cost_price: 12000, profit_margin: ((15000 - 12000) / 15000) * 100 },
          { product_name: 'Printer Paper', sku: 'PPR-001', category: 'Office Supplies', unit_price: 500, cost_price: 400, profit_margin: ((500 - 400) / 500) * 100 },
          { product_name: 'Desk Lamp', sku: 'DLM-001', category: 'Furniture', unit_price: 3500, cost_price: 2500, profit_margin: ((3500 - 2500) / 3500) * 100 },
        ]
        setReportData(productData)
        setSummaryStats([
          { id: '1', name: 'Total Products', value: '4' },
          { id: '2', name: 'Average Profit Margin', value: '22.2%' },
          { id: '3', name: 'Highest Margin Product', value: 'Desk Lamp' },
          { id: '4', name: 'Categories', value: '3' },
        ])
        break

      case 'receivables':
        const receivablesData = [
          { customer_name: 'ABC Electronics Ltd', invoice_number: 'INV-001', amount: 75000, due_date: '2024-01-15', days_overdue: 5, status: 'Overdue' },
          { customer_name: 'XYZ Trading Company', invoice_number: 'INV-002', amount: 45000, due_date: '2024-01-20', days_overdue: 0, status: 'Due' },
          { customer_name: 'Tech Solutions Pvt Ltd', invoice_number: 'INV-003', amount: 120000, due_date: '2024-01-25', days_overdue: -5, status: 'Not Due' },
        ]
        setReportData(receivablesData)
        setSummaryStats([
          { id: '1', name: 'Total Receivables', value: formatCurrency(240000) },
          { id: '2', name: 'Overdue Amount', value: formatCurrency(75000) },
          { id: '3', name: 'Current Due', value: formatCurrency(45000) },
          { id: '4', name: 'Not Yet Due', value: formatCurrency(120000) },
        ])
        break
    }
  }

  const generateSalesReport = async () => {
    // Real implementation would query sales_orders table
  }

  const generateInventoryReport = async () => {
    // Real implementation would query products and stock tables
  }

  const generateCustomerReport = async () => {
    // Real implementation would query customers and sales_orders tables
  }

  const generateProductReport = async () => {
    // Real implementation would query products table
  }

  const generateReceivablesReport = async () => {
    // Real implementation would query sales_orders with payment status
  }

  const exportReport = () => {
    if (reportData.length === 0) {
      alert('No data to export')
      return
    }

    const filename = `${activeReport}_report_${dateRange.start}_to_${dateRange.end}`
    exportToCSV(reportData, filename)
  }

  const reportTypes = [
    { id: 'sales', name: 'Sales Report', icon: ChartBarIcon, description: 'Sales performance and trends' },
    { id: 'inventory', name: 'Inventory Report', icon: CubeIcon, description: 'Stock levels and inventory status' },
    { id: 'customers', name: 'Customer Report', icon: UsersIcon, description: 'Customer analysis and activity' },
    { id: 'products', name: 'Product Master', icon: BuildingStorefrontIcon, description: 'Product catalog and pricing' },
    { id: 'receivables', name: 'Receivables Report', icon: CurrencyDollarIcon, description: 'Outstanding payments and aging' },
  ]

  const renderReportTable = () => {
    if (loading) {
      return (
        <div className="p-6 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-500">Generating report...</p>
        </div>
      )
    }

    if (reportData.length === 0) {
      return (
        <div className="p-6 text-center">
          <DocumentChartBarIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No data available for the selected period</p>
        </div>
      )
    }

    switch (activeReport) {
      case 'sales':
        return (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sales Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Orders</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customers</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {reportData.map((item: SalesReportItem, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(item.period).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {formatCurrency(item.sales_amount)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.orders_count}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.customers_count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )

      case 'inventory':
        return (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stock Value</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reorder Level</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {reportData.map((item: InventoryReportItem, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{item.product_name}</div>
                      <div className="text-sm text-gray-500">{item.sku}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.quantity_on_hand}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {formatCurrency(item.stock_value)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.reorder_level}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      item.status === 'In Stock' ? 'bg-green-100 text-green-800' :
                      item.status === 'Low Stock' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )

      case 'customers':
        return (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Orders</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Last Order</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {reportData.map((item: CustomerReportItem, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {item.customer_name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.total_orders}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {formatCurrency(item.total_amount)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(item.last_order_date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      item.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )

      case 'products':
        return (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Unit Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cost Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Profit Margin</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {reportData.map((item: ProductReportItem, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{item.product_name}</div>
                      <div className="text-sm text-gray-500">{item.sku}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.category}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {formatCurrency(item.unit_price)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatCurrency(item.cost_price)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                    {(item.profit_margin || 0).toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )

      default:
        return (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {Object.keys(reportData[0] || {}).map((key) => (
                  <th key={key} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    {key.replace('_', ' ')}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {reportData.map((item, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  {Object.values(item).map((value, valueIndex) => (
                    <td key={valueIndex} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {typeof value === 'number' && value > 1000 ? formatCurrency(value) : String(value)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )
    }
  }

  return (
    <DashboardLayout
      title="Reports & Analytics"
      subtitle="Generate comprehensive reports for business insights"
      actions={
        <div className="flex space-x-2">
          <Button
            variant="outline"
            onClick={exportReport}
            disabled={loading || reportData.length === 0}
          >
            <ArrowDownTrayIcon className="h-5 w-5 mr-2" />
            Export CSV
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Report Type Selection */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Select Report Type</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {reportTypes.map((report) => {
              const Icon = report.icon
              return (
                <button
                  key={report.id}
                  onClick={() => setActiveReport(report.id)}
                  className={`p-4 rounded-lg border-2 transition-colors text-left ${
                    activeReport === report.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <Icon className={`h-8 w-8 mb-2 ${
                    activeReport === report.id ? 'text-blue-600' : 'text-gray-400'
                  }`} />
                  <h4 className="font-medium text-gray-900">{report.name}</h4>
                  <p className="text-sm text-gray-500 mt-1">{report.description}</p>
                </button>
              )
            })}
          </div>
        </div>

        {/* Date Range Selection */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Date Range</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <Input
              label="Start Date"
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
            />
            <Input
              label="End Date"
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
            />
            <Button onClick={() => generateReport(activeReport)} disabled={loading}>
              <CalendarIcon className="h-5 w-5 mr-2" />
              Generate Report
            </Button>
          </div>
        </div>

        {/* Summary Statistics */}
        {summaryStats.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {summaryStats.map((stat) => (
              <div key={stat.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">{stat.name}</p>
                    <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                    {stat.change && (
                      <p className={`text-sm ${
                        stat.change > 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {stat.change > 0 ? '+' : ''}{stat.change}% from last period
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Report Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">
              {reportTypes.find(r => r.id === activeReport)?.name} 
              ({dateRange.start} to {dateRange.end})
            </h3>
          </div>
          
          <div className="overflow-x-auto">
            {renderReportTable()}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}