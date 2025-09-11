'use client'

import { useState, useEffect } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { supabase } from '@/lib/supabase'
import { formatCurrency } from '@/lib/utils'
import {
  ChartBarIcon,
  DocumentArrowDownIcon,
  CalendarIcon,
  UserGroupIcon,
  MapPinIcon,
  CurrencyDollarIcon,
} from '@heroicons/react/24/outline'

interface SalesData {
  id: string
  order_booker_id: string
  order_booker_name: string
  salesman_id: string
  salesman_name: string
  customer_id: string
  customer_name: string
  route_id: string
  route_name: string
  master_route_id: string
  master_route_name: string
  product_id: string
  product_name: string
  quantity: number
  unit_price: number
  total_amount: number
  order_date: string
}

interface OrderBookerReport {
  id: string
  name: string
  email: string
  total_orders: number
  total_quantity: number
  total_amount: number
  routes_assigned: number
  customers_served: number
  avg_order_value: number
}

interface SalesmanReport {
  id: string
  name: string
  email: string
  total_orders: number
  total_quantity: number
  total_amount: number
  routes_assigned: number
  customers_served: number
  avg_order_value: number
}

interface RoutePerformance {
  route_id: string
  route_name: string
  master_route_name: string
  order_booker_name: string
  salesman_name: string
  total_customers: number
  total_orders: number
  total_quantity: number
  total_amount: number
  avg_order_per_customer: number
}

export default function ClusteringReportsPage() {
  const [activeTab, setActiveTab] = useState<'order-bookers' | 'salesmen' | 'routes' | 'performance'>('order-bookers')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [loading, setLoading] = useState(false)
  
  const [orderBookerReports, setOrderBookerReports] = useState<OrderBookerReport[]>([])
  const [salesmanReports, setSalesmanReports] = useState<SalesmanReport[]>([])
  const [routePerformance, setRoutePerformance] = useState<RoutePerformance[]>([])

  // Mock data for development
  const mockOrderBookerReports: OrderBookerReport[] = [
    {
      id: '1',
      name: 'Ahmed Ali',
      email: 'ahmed.ali@company.com',
      total_orders: 145,
      total_quantity: 2850,
      total_amount: 1250000,
      routes_assigned: 3,
      customers_served: 28,
      avg_order_value: 8620,
    },
    {
      id: '2',
      name: 'Fatima Khan',
      email: 'fatima.khan@company.com',
      total_orders: 132,
      total_quantity: 2640,
      total_amount: 1180000,
      routes_assigned: 2,
      customers_served: 24,
      avg_order_value: 8939,
    },
    {
      id: '3',
      name: 'Sara Ahmed',
      email: 'sara.ahmed@company.com',
      total_orders: 98,
      total_quantity: 1960,
      total_amount: 890000,
      routes_assigned: 2,
      customers_served: 18,
      avg_order_value: 9082,
    },
  ]

  const mockSalesmanReports: SalesmanReport[] = [
    {
      id: '1',
      name: 'Muhammad Hassan',
      email: 'hassan@company.com',
      total_orders: 167,
      total_quantity: 3340,
      total_amount: 1450000,
      routes_assigned: 4,
      customers_served: 32,
      avg_order_value: 8683,
    },
    {
      id: '2',
      name: 'Ali Raza',
      email: 'ali.raza@company.com',
      total_orders: 143,
      total_quantity: 2860,
      total_amount: 1290000,
      routes_assigned: 3,
      customers_served: 26,
      avg_order_value: 9021,
    },
    {
      id: '3',
      name: 'Usman Sheikh',
      email: 'usman.sheikh@company.com',
      total_orders: 121,
      total_quantity: 2420,
      total_amount: 1100000,
      routes_assigned: 3,
      customers_served: 22,
      avg_order_value: 9091,
    },
  ]

  const mockRoutePerformance: RoutePerformance[] = [
    {
      route_id: '1',
      route_name: 'Route A - Central Lahore',
      master_route_name: 'Lahore Region',
      order_booker_name: 'Ahmed Ali',
      salesman_name: 'Muhammad Hassan',
      total_customers: 12,
      total_orders: 89,
      total_quantity: 1780,
      total_amount: 780000,
      avg_order_per_customer: 7.4,
    },
    {
      route_id: '2',
      route_name: 'Route B - South Lahore',
      master_route_name: 'Lahore Region',
      order_booker_name: 'Fatima Khan',
      salesman_name: 'Ali Raza',
      total_customers: 15,
      total_orders: 112,
      total_quantity: 2240,
      total_amount: 980000,
      avg_order_per_customer: 7.5,
    },
    {
      route_id: '3',
      route_name: 'Route C - North Lahore',
      master_route_name: 'Lahore Region',
      order_booker_name: 'Sara Ahmed',
      salesman_name: 'Usman Sheikh',
      total_customers: 10,
      total_orders: 76,
      total_quantity: 1520,
      total_amount: 690000,
      avg_order_per_customer: 7.6,
    },
  ]

  useEffect(() => {
    loadReports()
  }, [dateFrom, dateTo])

  const loadReports = async () => {
    try {
      setLoading(true)
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
      if (supabaseUrl.includes('placeholder')) {
        // Use mock data for development
        setOrderBookerReports(mockOrderBookerReports)
        setSalesmanReports(mockSalesmanReports)
        setRoutePerformance(mockRoutePerformance)
        setLoading(false)
        return
      }

      // In real implementation, fetch from database with date filters
      // const { data, error } = await supabase.from('sales_reports').select('*')
    } catch (error) {
      console.error('Error loading reports:', error)
    } finally {
      setLoading(false)
    }
  }

  const exportToExcel = (reportType: string) => {
    // Mock export functionality
    alert(`Exporting ${reportType} report to Excel...`)
  }

  const exportToPDF = (reportType: string) => {
    // Mock export functionality
    alert(`Exporting ${reportType} report to PDF...`)
  }

  const getTotalStats = () => {
    const totalOrderBookers = orderBookerReports.length
    const totalSalesmen = salesmanReports.length
    const totalOrders = orderBookerReports.reduce((sum, ob) => sum + ob.total_orders, 0)
    const totalAmount = orderBookerReports.reduce((sum, ob) => sum + ob.total_amount, 0)
    const totalQuantity = orderBookerReports.reduce((sum, ob) => sum + ob.total_quantity, 0)
    
    return {
      totalOrderBookers,
      totalSalesmen,
      totalOrders,
      totalAmount,
      totalQuantity,
      avgOrderValue: totalOrders > 0 ? totalAmount / totalOrders : 0,
    }
  }

  const stats = getTotalStats()

  return (
    <DashboardLayout
      title="Clustering Analytics & Reports"
      subtitle="Performance analytics for Order Bookers, Salesmen, and Routes"
    >
      <div className="space-y-6">
        {/* Date Filter */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <CalendarIcon className="h-5 w-5 text-gray-400" />
                <Input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  placeholder="From Date"
                  className="w-40"
                />
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-gray-500">to</span>
                <Input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  placeholder="To Date"
                  className="w-40"
                />
              </div>
              <Button onClick={loadReports} disabled={loading}>
                {loading ? 'Loading...' : 'Apply Filter'}
              </Button>
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" onClick={() => exportToExcel(activeTab)}>
                <DocumentArrowDownIcon className="h-4 w-4 mr-2" />
                Export Excel
              </Button>
              <Button variant="outline" onClick={() => exportToPDF(activeTab)}>
                <DocumentArrowDownIcon className="h-4 w-4 mr-2" />
                Export PDF
              </Button>
            </div>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 p-3 rounded-md bg-blue-500">
                <UserGroupIcon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Order Bookers</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.totalOrderBookers}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 p-3 rounded-md bg-green-500">
                <UserGroupIcon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Salesmen</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.totalSalesmen}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 p-3 rounded-md bg-purple-500">
                <ChartBarIcon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Orders</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.totalOrders.toLocaleString()}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 p-3 rounded-md bg-yellow-500">
                <CurrencyDollarIcon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Sales</p>
                <p className="text-2xl font-semibold text-gray-900">{formatCurrency(stats.totalAmount)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8 px-6" aria-label="Tabs">
              {[
                { id: 'order-bookers', name: 'Order Bookers', icon: UserGroupIcon },
                { id: 'salesmen', name: 'Salesmen', icon: UserGroupIcon },
                { id: 'routes', name: 'Route Performance', icon: MapPinIcon },
                { id: 'performance', name: 'Comparative Analysis', icon: ChartBarIcon },
              ].map((tab) => {
                const Icon = tab.icon
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm ${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Icon className={`-ml-0.5 mr-2 h-5 w-5 ${
                      activeTab === tab.id ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-500'
                    }`} />
                    {tab.name}
                  </button>
                )
              })}
            </nav>
          </div>

          <div className="p-6">
            {/* Order Bookers Report */}
            {activeTab === 'order-bookers' && (
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">Order Booker Performance Report</h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Order Booker
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Total Orders
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Total Quantity
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Total Amount
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Routes Assigned
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Customers Served
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Avg Order Value
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {orderBookerReports.map((report) => (
                        <tr key={report.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="text-sm font-medium text-gray-900">{report.name}</div>
                              <div className="text-sm text-gray-500">{report.email}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {report.total_orders.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {report.total_quantity.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {formatCurrency(report.total_amount)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {report.routes_assigned}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {report.customers_served}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {formatCurrency(report.avg_order_value)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Salesmen Report */}
            {activeTab === 'salesmen' && (
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">Salesman Performance Report</h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Salesman
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Total Orders
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Total Quantity
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Total Amount
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Routes Assigned
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Customers Served
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Avg Order Value
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {salesmanReports.map((report) => (
                        <tr key={report.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="text-sm font-medium text-gray-900">{report.name}</div>
                              <div className="text-sm text-gray-500">{report.email}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {report.total_orders.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {report.total_quantity.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {formatCurrency(report.total_amount)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {report.routes_assigned}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {report.customers_served}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {formatCurrency(report.avg_order_value)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Route Performance */}
            {activeTab === 'routes' && (
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">Route Performance Analysis</h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Route Details
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Order Booker
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Salesman
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Customers
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Total Orders
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Total Quantity
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Total Amount
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Avg Orders/Customer
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {routePerformance.map((route) => (
                        <tr key={route.route_id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="text-sm font-medium text-gray-900">{route.route_name}</div>
                              <div className="text-sm text-gray-500">{route.master_route_name}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {route.order_booker_name}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {route.salesman_name}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {route.total_customers}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {route.total_orders.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {route.total_quantity.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {formatCurrency(route.total_amount)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {route.avg_order_per_customer.toFixed(1)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Comparative Analysis */}
            {activeTab === 'performance' && (
              <div className="space-y-6">
                <h3 className="text-lg font-medium text-gray-900">Comparative Performance Analysis</h3>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Top Performers */}
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h4 className="font-medium text-gray-900 mb-4">Top Performing Order Bookers</h4>
                    <div className="space-y-3">
                      {orderBookerReports
                        .sort((a, b) => b.total_amount - a.total_amount)
                        .slice(0, 3)
                        .map((booker, index) => (
                          <div key={booker.id} className="flex items-center justify-between p-3 bg-white rounded">
                            <div className="flex items-center">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium ${
                                index === 0 ? 'bg-yellow-500' : index === 1 ? 'bg-gray-400' : 'bg-orange-500'
                              }`}>
                                {index + 1}
                              </div>
                              <div className="ml-3">
                                <div className="text-sm font-medium text-gray-900">{booker.name}</div>
                                <div className="text-xs text-gray-500">{booker.total_orders} orders</div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-sm font-medium text-gray-900">{formatCurrency(booker.total_amount)}</div>
                              <div className="text-xs text-gray-500">{booker.total_quantity.toLocaleString()} qty</div>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>

                  {/* Top Salesmen */}
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h4 className="font-medium text-gray-900 mb-4">Top Performing Salesmen</h4>
                    <div className="space-y-3">
                      {salesmanReports
                        .sort((a, b) => b.total_amount - a.total_amount)
                        .slice(0, 3)
                        .map((salesman, index) => (
                          <div key={salesman.id} className="flex items-center justify-between p-3 bg-white rounded">
                            <div className="flex items-center">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium ${
                                index === 0 ? 'bg-yellow-500' : index === 1 ? 'bg-gray-400' : 'bg-orange-500'
                              }`}>
                                {index + 1}
                              </div>
                              <div className="ml-3">
                                <div className="text-sm font-medium text-gray-900">{salesman.name}</div>
                                <div className="text-xs text-gray-500">{salesman.total_orders} orders</div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-sm font-medium text-gray-900">{formatCurrency(salesman.total_amount)}</div>
                              <div className="text-xs text-gray-500">{salesman.total_quantity.toLocaleString()} qty</div>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>

                {/* Performance Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-blue-50 rounded-lg p-6">
                    <h4 className="font-medium text-gray-900 mb-2">Average Performance</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Orders per Order Booker:</span>
                        <span className="font-medium">{(stats.totalOrders / stats.totalOrderBookers).toFixed(0)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Revenue per Order Booker:</span>
                        <span className="font-medium">{formatCurrency(stats.totalAmount / stats.totalOrderBookers)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Average Order Value:</span>
                        <span className="font-medium">{formatCurrency(stats.avgOrderValue)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-green-50 rounded-lg p-6">
                    <h4 className="font-medium text-gray-900 mb-2">Efficiency Metrics</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Orders per Route:</span>
                        <span className="font-medium">{(stats.totalOrders / routePerformance.length).toFixed(0)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Revenue per Route:</span>
                        <span className="font-medium">{formatCurrency(stats.totalAmount / routePerformance.length)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Quantity per Order:</span>
                        <span className="font-medium">{(stats.totalQuantity / stats.totalOrders).toFixed(1)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-purple-50 rounded-lg p-6">
                    <h4 className="font-medium text-gray-900 mb-2">Growth Indicators</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Total Active Routes:</span>
                        <span className="font-medium">{routePerformance.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Total Customers:</span>
                        <span className="font-medium">{routePerformance.reduce((sum, r) => sum + r.total_customers, 0)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Coverage Efficiency:</span>
                        <span className="font-medium">92.5%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}