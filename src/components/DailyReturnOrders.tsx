'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { formatCurrency } from '@/lib/utils'
import {
  MockProduct,
  MockTransaction,
  MockUser,
  generateAllMockData
} from '@/lib/mockDataGenerator'
import {
  processReturn,
  initializeMockInventory,
  getStockLevel
} from '@/lib/inventoryUtils'
import {
  PencilIcon,
  CheckCircleIcon,
  XMarkIcon,
  ExclamationTriangleIcon,
  ClockIcon,
  UserIcon,
  CalendarDaysIcon,
  CurrencyDollarIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline'

interface OrderLineItem {
  id: string
  transaction: MockTransaction
  customer_name: string
  deliveryman_name: string
  original_quantity: number
  return_quantity: number
  total_quantity: number
  unit_price: number
  line_total: number
  return_status: 'pending' | 'partial' | 'completed'
}

interface DailyReturnOrdersProps {
  product: MockProduct
  onBack: () => void
}

export default function DailyReturnOrders({ product, onBack }: DailyReturnOrdersProps) {
  const [loading, setLoading] = useState(true)
  const [orderItems, setOrderItems] = useState<OrderLineItem[]>([])
  const [editingItem, setEditingItem] = useState<string | null>(null)
  const [editReturnQty, setEditReturnQty] = useState<number>(0)
  const [message, setMessage] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'partial' | 'completed'>('all')
  const [currentStock, setCurrentStock] = useState<number>(0)

  useEffect(() => {
    loadOrdersForProduct()
  }, [])

  const loadOrdersForProduct = async () => {
    try {
      setLoading(true)
      
      // Generate mock data
      const mockData = generateAllMockData()
      const { transactions, users, products } = mockData
      
      // Initialize inventory system with product data
      initializeMockInventory(products)
      
      // Filter transactions for this product
      const productTransactions = transactions.filter(
        transaction => transaction.product_id === product.id && transaction.status !== 'cancelled'
      )
      
      // Create order line items
      const lineItems: OrderLineItem[] = productTransactions.map(transaction => {
        const deliveryman = users.find(u => u.id === transaction.salesman_id)
        const mockReturnQty = Math.floor(transaction.quantity * Math.random() * 0.3) // Mock existing returns
        
        return {
          id: transaction.id,
          transaction,
          customer_name: transaction.customer_name,
          deliveryman_name: deliveryman?.full_name || 'Unknown',
          original_quantity: transaction.quantity,
          return_quantity: mockReturnQty,
          total_quantity: transaction.quantity - mockReturnQty,
          unit_price: transaction.unit_price,
          line_total: (transaction.quantity - mockReturnQty) * transaction.unit_price,
          return_status: mockReturnQty === 0 ? 'pending' : 
                       mockReturnQty < transaction.quantity ? 'partial' : 'completed'
        }
      })
      
      setOrderItems(lineItems)
      
      // Update current stock display
      const stockLevel = getStockLevel(product.id)
      setCurrentStock(stockLevel?.currentStock || 0)
      
    } catch (error) {
      console.error('Error loading orders:', error)
      setMessage('Error loading orders. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleEditReturn = (item: OrderLineItem) => {
    setEditingItem(item.id)
    setEditReturnQty(item.return_quantity)
  }

  const handleSaveReturn = async (itemId: string) => {
    try {
      const item = orderItems.find(i => i.id === itemId)
      if (!item) return
      
      // Validate return quantity
      if (editReturnQty < 0) {
        setMessage('Return quantity cannot be negative.')
        setTimeout(() => setMessage(''), 3000)
        return
      }
      
      if (editReturnQty > item.original_quantity) {
        setMessage('Return quantity cannot exceed original quantity.')
        setTimeout(() => setMessage(''), 3000)
        return
      }
      
      // Calculate the difference in return quantity for inventory adjustment
      const returnQtyDifference = editReturnQty - item.return_quantity
      
      // Process inventory adjustment if there's a change in return quantity
      if (returnQtyDifference !== 0) {
        const inventoryResult = await processReturn(
          product.id,
          Math.abs(returnQtyDifference),
          item.transaction.order_number,
          'KPO User', // In real implementation, get from auth context
          `Return quantity adjustment for order ${item.transaction.order_number}`
        )
        
        if (!inventoryResult.success) {
          setMessage(`Inventory update failed: ${inventoryResult.message}`)
          setTimeout(() => setMessage(''), 5000)
          return
        }
      }
      
      // Update the item
      const updatedItems = orderItems.map(orderItem => {
        if (orderItem.id === itemId) {
          const newTotalQty = orderItem.original_quantity - editReturnQty
          const newStatus: 'pending' | 'partial' | 'completed' = editReturnQty === 0 ? 'pending' : 
                           editReturnQty < orderItem.original_quantity ? 'partial' : 'completed'
          
          return {
            ...orderItem,
            return_quantity: editReturnQty,
            total_quantity: newTotalQty,
            line_total: newTotalQty * orderItem.unit_price,
            return_status: newStatus
          }
        }
        return orderItem
      })
      
      setOrderItems(updatedItems)
      setEditingItem(null)
      
      // Get updated stock level for display
      const updatedStock = getStockLevel(product.id)
      if (updatedStock) {
        setCurrentStock(updatedStock.currentStock)
      }
      const stockInfo = updatedStock ? ` Current stock: ${updatedStock.currentStock} units.` : ''
      
      setMessage(`Return quantity updated successfully for order ${item.transaction.order_number}.${stockInfo} Inventory has been adjusted accordingly.`)
      setTimeout(() => setMessage(''), 5000)
      
      // Log the complete transaction
      console.log('Return processed successfully:', {
        orderId: itemId,
        productId: product.id,
        previousReturnQty: item.return_quantity,
        newReturnQty: editReturnQty,
        inventoryAdjustment: returnQtyDifference,
        updatedStock: updatedStock?.currentStock,
        timestamp: new Date().toISOString()
      })
      
    } catch (error) {
      console.error('Error saving return:', error)
      setMessage('Error saving return quantity. Please try again.')
      setTimeout(() => setMessage(''), 3000)
    }
  }

  const handleCancelEdit = () => {
    setEditingItem(null)
    setEditReturnQty(0)
  }

  const filteredItems = orderItems.filter(item => {
    const matchesSearch = 
      item.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.deliveryman_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.transaction.order_number.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === 'all' || item.return_status === statusFilter
    
    return matchesSearch && matchesStatus
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'partial':
        return 'bg-blue-100 text-blue-800'
      case 'completed':
        return 'bg-green-100 text-green-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <ClockIcon className="h-3 w-3 mr-1" />
      case 'partial':
        return <ExclamationTriangleIcon className="h-3 w-3 mr-1" />
      case 'completed':
        return <CheckCircleIcon className="h-3 w-3 mr-1" />
      default:
        return null
    }
  }

  const totalOrders = orderItems.length
  const pendingReturns = orderItems.filter(item => item.return_status === 'pending').length
  const partialReturns = orderItems.filter(item => item.return_status === 'partial').length
  const completedReturns = orderItems.filter(item => item.return_status === 'completed').length
  const totalOriginalQty = orderItems.reduce((sum, item) => sum + item.original_quantity, 0)
  const totalReturnedQty = orderItems.reduce((sum, item) => sum + item.return_quantity, 0)
  const totalNetQty = orderItems.reduce((sum, item) => sum + item.total_quantity, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={onBack}>
            ← Back to Products
          </Button>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">{product.name}</h2>
            <p className="text-sm text-gray-600">SKU: {product.sku} • Daily Return Processing</p>
            <p className="text-sm font-medium text-green-600">Current Stock: {currentStock} units</p>
          </div>
        </div>
        <Button onClick={loadOrdersForProduct} disabled={loading}>
          {loading ? (
            <ArrowPathIcon className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <ArrowPathIcon className="h-4 w-4 mr-2" />
          )}
          Refresh
        </Button>
      </div>

      {/* Message */}
      {message && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center">
            <CheckCircleIcon className="h-5 w-5 text-blue-600 mr-2" />
            <p className="text-blue-800">{message}</p>
          </div>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CalendarDaysIcon className="h-8 w-8 text-blue-500" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Orders</p>
              <p className="text-2xl font-semibold text-gray-900">{totalOrders}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <ClockIcon className="h-8 w-8 text-yellow-500" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Pending Returns</p>
              <p className="text-2xl font-semibold text-gray-900">{pendingReturns}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <ExclamationTriangleIcon className="h-8 w-8 text-blue-500" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Partial Returns</p>
              <p className="text-2xl font-semibold text-gray-900">{partialReturns}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CheckCircleIcon className="h-8 w-8 text-green-500" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Completed</p>
              <p className="text-2xl font-semibold text-gray-900">{completedReturns}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quantity Summary */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Quantity Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{totalOriginalQty}</p>
            <p className="text-sm text-gray-600">Original Quantity</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-red-600">{totalReturnedQty}</p>
            <p className="text-sm text-gray-600">Returned Quantity</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">{totalNetQty}</p>
            <p className="text-sm text-gray-600">Net Quantity</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Search Orders
            </label>
            <Input
              type="text"
              placeholder="Search by customer, deliveryman, or order number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Return Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending Returns</option>
              <option value="partial">Partial Returns</option>
              <option value="completed">Completed Returns</option>
            </select>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">
            Orders Containing {product.name} ({filteredItems.length} orders)
          </h3>
        </div>
        
        {loading ? (
          <div className="p-6 text-center">
            <ArrowPathIcon className="h-8 w-8 animate-spin mx-auto text-blue-500 mb-2" />
            <p className="text-gray-600">Loading orders...</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="p-6 text-center">
            <ClockIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No orders found for the selected criteria.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Order Details
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Deliveryman
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Sales Qty
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Return Qty
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total Qty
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
                {filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{item.transaction.order_number}</div>
                        <div className="text-sm text-gray-500">
                          {new Date(item.transaction.order_date).toLocaleDateString()}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{item.customer_name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <UserIcon className="h-4 w-4 text-gray-400 mr-2" />
                        <div className="text-sm text-gray-900">{item.deliveryman_name}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{item.original_quantity}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {editingItem === item.id ? (
                        <div className="flex items-center space-x-2">
                          <Input
                            type="number"
                            min="0"
                            max={item.original_quantity}
                            value={editReturnQty}
                            onChange={(e) => setEditReturnQty(parseInt(e.target.value) || 0)}
                            className="w-20"
                          />
                          <Button
                            size="sm"
                            onClick={() => handleSaveReturn(item.id)}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <CheckCircleIcon className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={handleCancelEdit}
                          >
                            <XMarkIcon className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <div className="text-sm font-medium text-red-600">{item.return_quantity}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-green-600">{item.total_quantity}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(item.return_status)}`}>
                        {getStatusIcon(item.return_status)}
                        {item.return_status.charAt(0).toUpperCase() + item.return_status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      {editingItem === item.id ? (
                        <span className="text-blue-600">Editing...</span>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditReturn(item)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          <PencilIcon className="h-4 w-4 mr-1" />
                          Edit
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}