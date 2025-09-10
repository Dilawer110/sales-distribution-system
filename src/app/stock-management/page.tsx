'use client'

import { useState, useEffect } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { supabase } from '@/lib/supabase'
import { formatCurrency } from '@/lib/utils'
import {
  PlusIcon,
  MagnifyingGlassIcon,
  BuildingStorefrontIcon,
  ExclamationTriangleIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  AdjustmentsHorizontalIcon,
} from '@heroicons/react/24/outline'

interface Product {
  id: string
  name: string
  sku: string
  category: string | null
  unit_price: number
  cost_price: number
  unit_of_measure: string
  reorder_level: number
}

interface StockItem {
  id: string
  product_id: string
  product?: Product
  quantity_on_hand: number
  reserved_quantity: number
  available_quantity: number
  last_updated: string
  status: 'in_stock' | 'low_stock' | 'out_of_stock'
  stock_value: number
}

interface StockMovement {
  id: string
  product_id: string
  product_name?: string
  product_sku?: string
  movement_type: 'in' | 'out' | 'adjustment'
  quantity: number
  reference_type: string | null
  reference_id: string | null
  notes: string | null
  created_at: string
}

interface StockAdjustmentFormData {
  product_id: string
  adjustment_type: 'increase' | 'decrease' | 'set'
  quantity: number
  notes: string
}

export default function StockManagementPage() {
  const [stockItems, setStockItems] = useState<StockItem[]>([])
  const [stockMovements, setStockMovements] = useState<StockMovement[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [showAdjustmentForm, setShowAdjustmentForm] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<StockItem | null>(null)
  const [adjustmentData, setAdjustmentData] = useState<StockAdjustmentFormData>({
    product_id: '',
    adjustment_type: 'increase',
    quantity: 0,
    notes: '',
  })
  const [activeTab, setActiveTab] = useState<'stock' | 'movements'>('stock')

  useEffect(() => {
    fetchStockData()
    fetchProducts()
    fetchStockMovements()
  }, [])

  const fetchStockData = async () => {
    try {
      setLoading(true)
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
      if (supabaseUrl.includes('placeholder')) {
        // Mock data for development
        const mockStock: StockItem[] = [
          {
            id: '1',
            product_id: '1',
            product: {
              id: '1',
              name: 'Laptop Computer',
              sku: 'LAP-001',
              category: 'Electronics',
              unit_price: 75000,
              cost_price: 60000,
              unit_of_measure: 'pcs',
              reorder_level: 5,
            },
            quantity_on_hand: 15,
            reserved_quantity: 3,
            available_quantity: 12,
            last_updated: new Date().toISOString(),
            status: 'in_stock',
            stock_value: 900000,
          },
          {
            id: '2',
            product_id: '2',
            product: {
              id: '2',
              name: 'Office Chair',
              sku: 'CHR-001',
              category: 'Furniture',
              unit_price: 15000,
              cost_price: 12000,
              unit_of_measure: 'pcs',
              reorder_level: 10,
            },
            quantity_on_hand: 8,
            reserved_quantity: 2,
            available_quantity: 6,
            last_updated: new Date().toISOString(),
            status: 'low_stock',
            stock_value: 96000,
          },
          {
            id: '3',
            product_id: '3',
            product: {
              id: '3',
              name: 'Printer Paper',
              sku: 'PPR-001',
              category: 'Office Supplies',
              unit_price: 500,
              cost_price: 400,
              unit_of_measure: 'ream',
              reorder_level: 50,
            },
            quantity_on_hand: 120,
            reserved_quantity: 20,
            available_quantity: 100,
            last_updated: new Date().toISOString(),
            status: 'in_stock',
            stock_value: 48000,
          },
        ]
        setStockItems(mockStock)
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('stock')
        .select(`
          *,
          products(*)
        `)
        .order('last_updated', { ascending: false })

      if (error) {
        console.error('Error fetching stock data:', error)
      } else {
        // Process stock data to add calculated fields
        const processedStock = (data || []).map(item => ({
          ...item,
          available_quantity: item.quantity_on_hand - item.reserved_quantity,
          status: getStockStatus(item.quantity_on_hand, item.products?.reorder_level || 0),
          stock_value: item.quantity_on_hand * (item.products?.cost_price || 0),
        }))
        setStockItems(processedStock)
      }
    } catch (error) {
      console.error('Error fetching stock data:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchProducts = async () => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
    if (supabaseUrl.includes('placeholder')) {
      // Products already included in mock stock data
      return
    }

    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .order('name')

      if (!error) setProducts(data || [])
    } catch (error) {
      console.error('Error fetching products:', error)
    }
  }

  const fetchStockMovements = async () => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
    if (supabaseUrl.includes('placeholder')) {
      // Mock stock movements
      const mockMovements: StockMovement[] = [
        {
          id: '1',
          product_id: '1',
          product_name: 'Laptop Computer',
          product_sku: 'LAP-001',
          movement_type: 'in',
          quantity: 10,
          reference_type: 'purchase_order',
          reference_id: 'PO-001',
          notes: 'Received from supplier',
          created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: '2',
          product_id: '2',
          product_name: 'Office Chair',
          product_sku: 'CHR-001',
          movement_type: 'out',
          quantity: 5,
          reference_type: 'sales_order',
          reference_id: 'SO-001',
          notes: 'Sold to customer',
          created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: '3',
          product_id: '3',
          product_name: 'Printer Paper',
          product_sku: 'PPR-001',
          movement_type: 'adjustment',
          quantity: -5,
          reference_type: 'adjustment',
          reference_id: null,
          notes: 'Damaged goods adjustment',
          created_at: new Date().toISOString(),
        },
      ]
      setStockMovements(mockMovements)
      return
    }

    try {
      const { data, error } = await supabase
        .from('stock_movements')
        .select(`
          *,
          products(name, sku)
        `)
        .order('created_at', { ascending: false })
        .limit(50)

      if (!error) setStockMovements(data || [])
    } catch (error) {
      console.error('Error fetching stock movements:', error)
    }
  }

  const getStockStatus = (quantity: number, reorderLevel: number): 'in_stock' | 'low_stock' | 'out_of_stock' => {
    if (quantity === 0) return 'out_of_stock'
    if (quantity <= reorderLevel) return 'low_stock'
    return 'in_stock'
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'in_stock':
        return 'bg-green-100 text-green-800'
      case 'low_stock':
        return 'bg-yellow-100 text-yellow-800'
      case 'out_of_stock':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getMovementIcon = (type: string) => {
    switch (type) {
      case 'in':
        return <ArrowUpIcon className="h-4 w-4 text-green-600" />
      case 'out':
        return <ArrowDownIcon className="h-4 w-4 text-red-600" />
      case 'adjustment':
        return <AdjustmentsHorizontalIcon className="h-4 w-4 text-blue-600" />
      default:
        return null
    }
  }

  const handleStockAdjustment = (stockItem: StockItem) => {
    setSelectedProduct(stockItem)
    setAdjustmentData({
      product_id: stockItem.product_id,
      adjustment_type: 'increase',
      quantity: 0,
      notes: '',
    })
    setShowAdjustmentForm(true)
  }

  const submitAdjustment = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (adjustmentData.quantity <= 0) {
      alert('Please enter a valid quantity')
      return
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
    
    if (supabaseUrl.includes('placeholder')) {
      // Mock adjustment for development
      const updatedStock = stockItems.map(item => {
        if (item.product_id === adjustmentData.product_id) {
          let newQuantity = item.quantity_on_hand
          
          switch (adjustmentData.adjustment_type) {
            case 'increase':
              newQuantity += adjustmentData.quantity
              break
            case 'decrease':
              newQuantity = Math.max(0, newQuantity - adjustmentData.quantity)
              break
            case 'set':
              newQuantity = adjustmentData.quantity
              break
          }
          
          return {
            ...item,
            quantity_on_hand: newQuantity,
            available_quantity: newQuantity - item.reserved_quantity,
            status: getStockStatus(newQuantity, item.product?.reorder_level || 0),
            stock_value: newQuantity * (item.product?.cost_price || 0),
            last_updated: new Date().toISOString(),
          }
        }
        return item
      })
      
      setStockItems(updatedStock)
      
      // Add movement record
      const movementQuantity = adjustmentData.adjustment_type === 'decrease' 
        ? -adjustmentData.quantity 
        : adjustmentData.quantity
      
      const newMovement: StockMovement = {
        id: Date.now().toString(),
        product_id: adjustmentData.product_id,
        product_name: selectedProduct?.product?.name,
        product_sku: selectedProduct?.product?.sku,
        movement_type: 'adjustment',
        quantity: movementQuantity,
        reference_type: 'adjustment',
        reference_id: null,
        notes: adjustmentData.notes || `Stock ${adjustmentData.adjustment_type}`,
        created_at: new Date().toISOString(),
      }
      
      setStockMovements([newMovement, ...stockMovements])
      resetAdjustmentForm()
      return
    }

    // Real Supabase implementation would go here
    try {
      // Implementation for real database
      resetAdjustmentForm()
    } catch (error) {
      console.error('Error adjusting stock:', error)
    }
  }

  const resetAdjustmentForm = () => {
    setAdjustmentData({
      product_id: '',
      adjustment_type: 'increase',
      quantity: 0,
      notes: '',
    })
    setSelectedProduct(null)
    setShowAdjustmentForm(false)
  }

  const filteredStock = stockItems.filter(item =>
    item.product?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.product?.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.product?.category && item.product.category.toLowerCase().includes(searchTerm.toLowerCase()))
  )

  const totalStockValue = stockItems.reduce((sum, item) => sum + item.stock_value, 0)
  const lowStockCount = stockItems.filter(item => item.status === 'low_stock').length
  const outOfStockCount = stockItems.filter(item => item.status === 'out_of_stock').length

  return (
    <DashboardLayout
      title="Stock Management"
      subtitle="Monitor inventory levels and track stock movements"
      actions={
        <div className="flex space-x-2">
          <Button
            variant={activeTab === 'stock' ? 'primary' : 'outline'}
            onClick={() => setActiveTab('stock')}
          >
            Stock Levels
          </Button>
          <Button
            variant={activeTab === 'movements' ? 'primary' : 'outline'}
            onClick={() => setActiveTab('movements')}
          >
            Stock Movements
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 p-3 rounded-md bg-blue-500">
                <BuildingStorefrontIcon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Stock Value</p>
                <p className="text-2xl font-semibold text-gray-900">{formatCurrency(totalStockValue)}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 p-3 rounded-md bg-green-500">
                <BuildingStorefrontIcon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Products in Stock</p>
                <p className="text-2xl font-semibold text-gray-900">{stockItems.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 p-3 rounded-md bg-yellow-500">
                <ExclamationTriangleIcon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Low Stock Items</p>
                <p className="text-2xl font-semibold text-gray-900">{lowStockCount}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 p-3 rounded-md bg-red-500">
                <ExclamationTriangleIcon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Out of Stock</p>
                <p className="text-2xl font-semibold text-gray-900">{outOfStockCount}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <Input
              type="text"
              placeholder="Search products by name, SKU, or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Stock Adjustment Form */}
        {showAdjustmentForm && (
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Adjust Stock - {selectedProduct?.product?.name}
            </h3>
            <form onSubmit={submitAdjustment} className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Adjustment Type
                </label>
                <select
                  value={adjustmentData.adjustment_type}
                  onChange={(e) => setAdjustmentData({ ...adjustmentData, adjustment_type: e.target.value as any })}
                  className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="increase">Increase Stock</option>
                  <option value="decrease">Decrease Stock</option>
                  <option value="set">Set Stock Level</option>
                </select>
              </div>
              <Input
                label="Quantity"
                type="number"
                min="1"
                value={adjustmentData.quantity}
                onChange={(e) => setAdjustmentData({ ...adjustmentData, quantity: parseInt(e.target.value) || 0 })}
                required
              />
              <Input
                label="Notes"
                value={adjustmentData.notes}
                onChange={(e) => setAdjustmentData({ ...adjustmentData, notes: e.target.value })}
                placeholder="Reason for adjustment"
              />
              <div className="flex items-end space-x-2">
                <Button type="submit">Apply</Button>
                <Button type="button" variant="outline" onClick={resetAdjustmentForm}>
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Content based on active tab */}
        {activeTab === 'stock' ? (
          /* Stock Levels Table */
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Stock Levels ({filteredStock.length})</h3>
            </div>
            
            {loading ? (
              <div className="p-6 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2 text-gray-500">Loading stock data...</p>
              </div>
            ) : filteredStock.length === 0 ? (
              <div className="p-6 text-center">
                <BuildingStorefrontIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No stock items found</p>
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
                        On Hand
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Reserved
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Available
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Reorder Level
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Stock Value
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
                    {filteredStock.map((item) => (
                      <tr key={item.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">{item.product?.name}</div>
                            <div className="text-sm text-gray-500">{item.product?.sku}</div>
                            {item.product?.category && (
                              <div className="text-sm text-gray-500">{item.product.category}</div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {item.quantity_on_hand} {item.product?.unit_of_measure}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {item.reserved_quantity} {item.product?.unit_of_measure}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {item.available_quantity} {item.product?.unit_of_measure}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {item.product?.reorder_level} {item.product?.unit_of_measure}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {formatCurrency(item.stock_value)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(item.status)}`}>
                            {item.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleStockAdjustment(item)}
                          >
                            <AdjustmentsHorizontalIcon className="h-4 w-4 mr-1" />
                            Adjust
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          /* Stock Movements Table */
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Recent Stock Movements ({stockMovements.length})</h3>
            </div>
            
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Product
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Movement
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Quantity
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Reference
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Notes
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {stockMovements.map((movement) => (
                    <tr key={movement.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{movement.product_name}</div>
                          <div className="text-sm text-gray-500">{movement.product_sku}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          {getMovementIcon(movement.movement_type)}
                          <span className="ml-2 text-sm text-gray-900 capitalize">
                            {movement.movement_type}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`text-sm font-medium ${
                          movement.quantity > 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {movement.quantity > 0 ? '+' : ''}{movement.quantity}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {movement.reference_id || '-'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {movement.notes || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(movement.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}