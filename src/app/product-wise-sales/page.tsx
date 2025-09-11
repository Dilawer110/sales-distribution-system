'use client'

import { useState, useEffect } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useRole } from '@/contexts/AuthContext'
import { formatCurrency } from '@/lib/utils'
import {
  generateAllMockData,
  MockProduct,
  MockTransaction,
  MockUser
} from '@/lib/mockDataGenerator'
import DailyReturnOrders from '@/components/DailyReturnOrders'
import {
  MagnifyingGlassIcon,
  CubeIcon,
  ArrowPathIcon,
  ChartBarIcon,
  UserIcon,
  CalendarDaysIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline'

interface ProductSalesData {
  product: MockProduct
  totalSales: number
  totalQuantity: number
  totalReturns: number
  returnedQuantity: number
  netSales: number
  netQuantity: number
  orderCount: number
  deliverymenCount: number
  lastSaleDate: string
  pendingReturns: number
}

interface DeliverymanSalesData {
  deliveryman: MockUser
  totalSales: number
  totalQuantity: number
  orderCount: number
  productCount: number
  lastSaleDate: string
}

export default function ProductWiseSalesPage() {
  const { isKPO, isAdmin, isManager } = useRole()
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedDeliveryman, setSelectedDeliveryman] = useState<string>('all')
  const [dateFilter, setDateFilter] = useState<'today' | 'week' | 'month' | 'all'>('today')
  const [activeView, setActiveView] = useState<'products' | 'deliverymen'>('products')
  const [productSalesData, setProductSalesData] = useState<ProductSalesData[]>([])
  const [deliverymenSalesData, setDeliverymenSalesData] = useState<DeliverymanSalesData[]>([])
  const [selectedProduct, setSelectedProduct] = useState<MockProduct | null>(null)
  const [showDailyReturn, setShowDailyReturn] = useState(false)

  // Check if user has permission to access this page
  const hasAccess = isKPO() || isAdmin() || isManager()

  useEffect(() => {
    if (hasAccess) {
      loadSalesData()
    }
  }, [hasAccess, selectedDeliveryman, dateFilter])

  const loadSalesData = async () => {
    try {
      setLoading(true)
      
      // Generate mock data
      const mockData = generateAllMockData()
      const { products, transactions, users } = mockData
      
      // Filter deliverymen
      const deliverymen = users.filter(user => user.role === 'deliveryman')
      
      // Filter transactions based on date and deliveryman
      const filteredTransactions = transactions.filter(transaction => {
        const transactionDate = new Date(transaction.order_date)
        const today = new Date()
        
        // Date filter
        let dateMatch = true
        switch (dateFilter) {
          case 'today':
            dateMatch = transactionDate.toDateString() === today.toDateString()
            break
          case 'week':
            const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
            dateMatch = transactionDate >= weekAgo
            break
          case 'month':
            const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
            dateMatch = transactionDate >= monthAgo
            break
          case 'all':
            dateMatch = true
            break
        }
        
        // Deliveryman filter
        const deliverymanMatch = selectedDeliveryman === 'all' || transaction.salesman_id === selectedDeliveryman
        
        return dateMatch && deliverymanMatch && transaction.status !== 'cancelled'
      })
      
      // Calculate product-wise sales data
      const productSalesMap = new Map<string, ProductSalesData>()
      
      filteredTransactions.forEach(transaction => {
        const product = products.find(p => p.id === transaction.product_id)
        if (!product) return
        
        if (!productSalesMap.has(product.id)) {
          productSalesMap.set(product.id, {
            product,
            totalSales: 0,
            totalQuantity: 0,
            totalReturns: 0,
            returnedQuantity: 0,
            netSales: 0,
            netQuantity: 0,
            orderCount: 0,
            deliverymenCount: 0,
            lastSaleDate: transaction.order_date,
            pendingReturns: Math.floor(Math.random() * 5) // Mock pending returns
          })
        }
        
        const data = productSalesMap.get(product.id)!
        data.totalSales += transaction.final_amount
        data.totalQuantity += transaction.quantity
        data.orderCount += 1
        
        // Mock return data (in real implementation, this would come from return records)
        const mockReturnQty = Math.floor(transaction.quantity * Math.random() * 0.3) // 0-30% returns
        const mockReturnAmount = mockReturnQty * transaction.unit_price
        
        data.totalReturns += mockReturnAmount
        data.returnedQuantity += mockReturnQty
        data.netSales = data.totalSales - data.totalReturns
        data.netQuantity = data.totalQuantity - data.returnedQuantity
        
        if (new Date(transaction.order_date) > new Date(data.lastSaleDate)) {
          data.lastSaleDate = transaction.order_date
        }
      })
      
      // Calculate deliveryman-wise sales data
      const deliverymanSalesMap = new Map<string, DeliverymanSalesData>()
      
      filteredTransactions.forEach(transaction => {
        const deliveryman = deliverymen.find(d => d.id === transaction.salesman_id)
        if (!deliveryman) return
        
        if (!deliverymanSalesMap.has(deliveryman.id)) {
          deliverymanSalesMap.set(deliveryman.id, {
            deliveryman,
            totalSales: 0,
            totalQuantity: 0,
            orderCount: 0,
            productCount: 0,
            lastSaleDate: transaction.order_date
          })
        }
        
        const data = deliverymanSalesMap.get(deliveryman.id)!
        data.totalSales += transaction.final_amount
        data.totalQuantity += transaction.quantity
        data.orderCount += 1
        
        if (new Date(transaction.order_date) > new Date(data.lastSaleDate)) {
          data.lastSaleDate = transaction.order_date
        }
      })
      
      // Calculate unique product count for each deliveryman
      deliverymanSalesMap.forEach((data, deliverymanId) => {
        const uniqueProducts = new Set(
          filteredTransactions
            .filter(t => t.salesman_id === deliverymanId)
            .map(t => t.product_id)
        )
        data.productCount = uniqueProducts.size
      })
      
      setProductSalesData(Array.from(productSalesMap.values()))
      setDeliverymenSalesData(Array.from(deliverymanSalesMap.values()))
      
    } catch (error) {
      console.error('Error loading sales data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDailyReturn = (product: MockProduct) => {
    setSelectedProduct(product)
    setShowDailyReturn(true)
  }

  const filteredProductData = productSalesData.filter(data =>
    data.product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    data.product.sku.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const filteredDeliverymanData = deliverymenSalesData.filter(data =>
    data.deliveryman.full_name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (!hasAccess) {
    return (
      <DashboardLayout title="Access Denied">
        <div className="text-center py-12">
          <ExclamationTriangleIcon className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Access Denied</h3>
          <p className="text-gray-600">You don't have permission to access this page.</p>
        </div>
      </DashboardLayout>
    )
  }

  if (showDailyReturn && selectedProduct) {
    return (
      <DashboardLayout title={`Daily Returns - ${selectedProduct.name}`}>
        <DailyReturnOrders 
          product={selectedProduct} 
          onBack={() => setShowDailyReturn(false)}
        />
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout title="Product Wise Sales by Deliveryman">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Product Wise Sales</h1>
            <p className="mt-1 text-sm text-gray-600">
              Track sales performance by products and deliverymen, manage daily returns
            </p>
          </div>
          <div className="mt-4 sm:mt-0">
            <Button
              onClick={loadSalesData}
              disabled={loading}
              className="flex items-center"
            >
              {loading ? (
                <ArrowPathIcon className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <ArrowPathIcon className="h-4 w-4 mr-2" />
              )}
              Refresh Data
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Search
              </label>
              <div className="relative">
                <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search products or deliverymen..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                View
              </label>
              <select
                value={activeView}
                onChange={(e) => setActiveView(e.target.value as 'products' | 'deliverymen')}
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="products">By Products</option>
                <option value="deliverymen">By Deliverymen</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Deliveryman
              </label>
              <select
                value={selectedDeliveryman}
                onChange={(e) => setSelectedDeliveryman(e.target.value)}
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Deliverymen</option>
                {deliverymenSalesData.map(data => (
                  <option key={data.deliveryman.id} value={data.deliveryman.id}>
                    {data.deliveryman.full_name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Period
              </label>
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value as any)}
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="today">Today</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="all">All Time</option>
              </select>
            </div>
          </div>
        </div>

        {/* Products View */}
        {activeView === 'products' && (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <CubeIcon className="h-5 w-5 mr-2" />
                Product Sales Summary ({filteredProductData.length} products)
              </h3>
            </div>
            
            {loading ? (
              <div className="p-6 text-center">
                <ArrowPathIcon className="h-8 w-8 animate-spin mx-auto text-blue-500 mb-2" />
                <p className="text-gray-600">Loading sales data...</p>
              </div>
            ) : filteredProductData.length === 0 ? (
              <div className="p-6 text-center">
                <CubeIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No products found for the selected criteria.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Product
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Sales
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Returns
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Net Performance
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Orders
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredProductData.map((data) => (
                      <tr key={data.product.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">{data.product.name}</div>
                            <div className="text-sm text-gray-500">SKU: {data.product.sku}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">{formatCurrency(data.totalSales)}</div>
                            <div className="text-sm text-gray-500">{data.totalQuantity} units</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-red-600">{formatCurrency(data.totalReturns)}</div>
                            <div className="text-sm text-gray-500">{data.returnedQuantity} units</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-green-600">{formatCurrency(data.netSales)}</div>
                            <div className="text-sm text-gray-500">{data.netQuantity} units</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{data.orderCount} orders</div>
                          <div className="text-sm text-gray-500">{data.deliverymenCount} deliverymen</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {data.pendingReturns > 0 ? (
                            <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                              {data.pendingReturns} Pending Returns
                            </span>
                          ) : (
                            <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                              <CheckCircleIcon className="h-3 w-3 mr-1" />
                              Up to Date
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDailyReturn(data.product)}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            Daily Return
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Deliverymen View */}
        {activeView === 'deliverymen' && (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <UserIcon className="h-5 w-5 mr-2" />
                Deliveryman Sales Summary ({filteredDeliverymanData.length} deliverymen)
              </h3>
            </div>
            
            {loading ? (
              <div className="p-6 text-center">
                <ArrowPathIcon className="h-8 w-8 animate-spin mx-auto text-blue-500 mb-2" />
                <p className="text-gray-600">Loading sales data...</p>
              </div>
            ) : filteredDeliverymanData.length === 0 ? (
              <div className="p-6 text-center">
                <UserIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No deliverymen found for the selected criteria.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Deliveryman
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Total Sales
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Orders
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Products
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Last Sale
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredDeliverymanData.map((data) => (
                      <tr key={data.deliveryman.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">{data.deliveryman.full_name}</div>
                            <div className="text-sm text-gray-500">{data.deliveryman.email}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">{formatCurrency(data.totalSales)}</div>
                            <div className="text-sm text-gray-500">{data.totalQuantity} units</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{data.orderCount}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{data.productCount}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {new Date(data.lastSaleDate).toLocaleDateString()}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}