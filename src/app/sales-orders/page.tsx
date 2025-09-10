'use client'

import { useState, useEffect } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { supabase } from '@/lib/supabase'
import { formatCurrency, generateOrderNumber, getStatusColor } from '@/lib/utils'
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  MagnifyingGlassIcon,
  ShoppingCartIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline'

interface Product {
  id: string
  name: string
  sku: string
  unit_price: number
  unit_of_measure: string
}

interface Customer {
  id: string
  name: string
  email: string | null
  phone: string | null
  route_id: string | null
  payout_amount?: number
  arrears_amount?: number
}

interface Route {
  id: string
  name: string
}

interface SalesOrderItem {
  id?: string
  product_id: string
  product_name?: string
  product_sku?: string
  quantity: number
  unit_price: number
  total_price: number
}

interface SalesOrder {
  id: string
  so_number: string
  customer_id: string | null
  customer_name?: string
  status: 'draft' | 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled'
  order_date: string
  delivery_date: string | null
  route_id: string | null
  route_name?: string
  subtotal: number
  tax_amount: number
  total_amount: number
  payment_status: 'pending' | 'partial' | 'paid' | 'overdue'
  notes: string | null
  created_at: string
  items?: SalesOrderItem[]
}

interface SalesOrderFormData {
  customer_id: string
  delivery_date: string
  route_id: string
  notes: string
  items: SalesOrderItem[]
}

export default function SalesOrdersPage() {
  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [routes, setRoutes] = useState<Route[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingOrder, setEditingOrder] = useState<SalesOrder | null>(null)
  const [formData, setFormData] = useState<SalesOrderFormData>({
    customer_id: '',
    delivery_date: '',
    route_id: '',
    notes: '',
    items: [],
  })
  const [productSearch, setProductSearch] = useState('')
  const [showProductSearch, setShowProductSearch] = useState(false)

  useEffect(() => {
    fetchSalesOrders()
    fetchCustomers()
    fetchProducts()
    fetchRoutes()
  }, [])

  const fetchSalesOrders = async () => {
    try {
      setLoading(true)
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
      if (supabaseUrl.includes('placeholder')) {
        // Mock data for development
        const mockOrders: SalesOrder[] = [
          {
            id: '1',
            so_number: 'SO-001',
            customer_id: '1',
            customer_name: 'ABC Electronics Ltd',
            status: 'confirmed',
            order_date: new Date().toISOString().split('T')[0],
            delivery_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            route_id: '1',
            route_name: 'Model Town',
            subtotal: 150000,
            tax_amount: 24000,
            total_amount: 174000,
            payment_status: 'pending',
            notes: 'Urgent delivery required',
            created_at: new Date().toISOString(),
            items: [
              {
                id: '1',
                product_id: '1',
                product_name: 'Laptop Computer',
                product_sku: 'LAP-001',
                quantity: 2,
                unit_price: 75000,
                total_price: 150000,
              },
            ],
          },
          {
            id: '2',
            so_number: 'SO-002',
            customer_id: '2',
            customer_name: 'XYZ Trading Company',
            status: 'draft',
            order_date: new Date().toISOString().split('T')[0],
            delivery_date: null,
            route_id: '2',
            route_name: 'Faisal Town',
            subtotal: 30000,
            tax_amount: 4800,
            total_amount: 34800,
            payment_status: 'pending',
            notes: null,
            created_at: new Date().toISOString(),
            items: [
              {
                id: '2',
                product_id: '2',
                product_name: 'Office Chair',
                product_sku: 'CHR-001',
                quantity: 2,
                unit_price: 15000,
                total_price: 30000,
              },
            ],
          },
        ]
        setSalesOrders(mockOrders)
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('sales_orders')
        .select(`
          *,
          customers(name),
          routes(name),
          sales_order_items(
            *,
            products(name, sku)
          )
        `)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching sales orders:', error)
      } else {
        setSalesOrders(data || [])
      }
    } catch (error) {
      console.error('Error fetching sales orders:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchCustomers = async () => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
    if (supabaseUrl.includes('placeholder')) {
      const mockCustomers: Customer[] = [
        { id: '1', name: 'ABC Electronics Ltd', email: 'contact@abcelectronics.com', phone: '+92-300-1234567', route_id: '1', payout_amount: 2500, arrears_amount: 0 },
        { id: '2', name: 'XYZ Trading Company', email: 'info@xyztrading.com', phone: '+92-301-9876543', route_id: '2', payout_amount: 0, arrears_amount: 1500 },
        { id: '3', name: 'Tech Solutions Pvt Ltd', email: 'sales@techsolutions.com', phone: '+92-302-5555555', route_id: '4', payout_amount: 5000, arrears_amount: 2000 },
      ]
      setCustomers(mockCustomers)
      return
    }

    try {
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .eq('is_active', true)
        .order('name')

      if (!error) setCustomers(data || [])
    } catch (error) {
      console.error('Error fetching customers:', error)
    }
  }

  const fetchProducts = async () => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
    if (supabaseUrl.includes('placeholder')) {
      const mockProducts: Product[] = [
        { id: '1', name: 'Laptop Computer', sku: 'LAP-001', unit_price: 75000, unit_of_measure: 'pcs' },
        { id: '2', name: 'Office Chair', sku: 'CHR-001', unit_price: 15000, unit_of_measure: 'pcs' },
        { id: '3', name: 'Printer Paper', sku: 'PPR-001', unit_price: 500, unit_of_measure: 'ream' },
      ]
      setProducts(mockProducts)
      return
    }

    try {
      const { data, error } = await supabase
        .from('products')
        .select('id, name, sku, unit_price, unit_of_measure')
        .eq('is_active', true)
        .order('name')

      if (!error) setProducts(data || [])
    } catch (error) {
      console.error('Error fetching products:', error)
    }
  }

  const fetchRoutes = async () => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
    if (supabaseUrl.includes('placeholder')) {
      const mockRoutes: Route[] = [
        { id: '1', name: 'Model Town' },
        { id: '2', name: 'Faisal Town' },
        { id: '3', name: 'Allama Iqbal Town' },
        { id: '4', name: 'Gulberg' },
        { id: '5', name: 'DHA' },
      ]
      setRoutes(mockRoutes)
      return
    }

    try {
      const { data, error } = await supabase
        .from('routes')
        .select('id, name')
        .eq('is_active', true)
        .order('name')

      if (!error) setRoutes(data || [])
    } catch (error) {
      console.error('Error fetching routes:', error)
    }
  }

  const addProductToOrder = (product: Product) => {
    const existingItem = formData.items.find(item => item.product_id === product.id)
    
    if (existingItem) {
      setFormData({
        ...formData,
        items: formData.items.map(item =>
          item.product_id === product.id
            ? { ...item, quantity: item.quantity + 1, total_price: (item.quantity + 1) * item.unit_price }
            : item
        )
      })
    } else {
      const newItem: SalesOrderItem = {
        product_id: product.id,
        product_name: product.name,
        product_sku: product.sku,
        quantity: 1,
        unit_price: product.unit_price,
        total_price: product.unit_price,
      }
      setFormData({
        ...formData,
        items: [...formData.items, newItem]
      })
    }
    setShowProductSearch(false)
    setProductSearch('')
  }

  const updateItemQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productId)
      return
    }

    setFormData({
      ...formData,
      items: formData.items.map(item =>
        item.product_id === productId
          ? { ...item, quantity, total_price: quantity * item.unit_price }
          : item
      )
    })
  }

  const removeItem = (productId: string) => {
    setFormData({
      ...formData,
      items: formData.items.filter(item => item.product_id !== productId)
    })
  }

  const calculateTotals = () => {
    const subtotal = formData.items.reduce((sum, item) => sum + item.total_price, 0)
    const taxAmount = subtotal * 0.16 // 16% tax
    const totalAmount = subtotal + taxAmount
    return { subtotal, taxAmount, totalAmount }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (formData.items.length === 0) {
      alert('Please add at least one item to the order')
      return
    }

    const { subtotal, taxAmount, totalAmount } = calculateTotals()
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
    
    if (supabaseUrl.includes('placeholder')) {
      // Mock save for development
      const newOrder: SalesOrder = {
        id: editingOrder?.id || Date.now().toString(),
        so_number: editingOrder?.so_number || generateOrderNumber('SO'),
        customer_id: formData.customer_id,
        customer_name: customers.find(c => c.id === formData.customer_id)?.name,
        status: 'draft',
        order_date: new Date().toISOString().split('T')[0],
        delivery_date: formData.delivery_date || null,
        route_id: formData.route_id || null,
        route_name: routes.find(r => r.id === formData.route_id)?.name,
        subtotal,
        tax_amount: taxAmount,
        total_amount: totalAmount,
        payment_status: 'pending',
        notes: formData.notes || null,
        created_at: editingOrder?.created_at || new Date().toISOString(),
        items: formData.items,
      }

      if (editingOrder) {
        setSalesOrders(salesOrders.map(o => o.id === editingOrder.id ? newOrder : o))
      } else {
        setSalesOrders([newOrder, ...salesOrders])
      }

      resetForm()
      return
    }

    // Real Supabase implementation would go here
    try {
      // Implementation for real database
      resetForm()
    } catch (error) {
      console.error('Error saving sales order:', error)
    }
  }

  const handleEdit = (order: SalesOrder) => {
    setEditingOrder(order)
    setFormData({
      customer_id: order.customer_id || '',
      delivery_date: order.delivery_date || '',
      route_id: order.route_id || '',
      notes: order.notes || '',
      items: order.items || [],
    })
    setShowAddForm(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this sales order?')) return

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
    if (supabaseUrl.includes('placeholder')) {
      // Mock delete for development
      setSalesOrders(salesOrders.filter(o => o.id !== id))
      return
    }

    try {
      const { error } = await supabase
        .from('sales_orders')
        .delete()
        .eq('id', id)

      if (error) throw error
      await fetchSalesOrders()
    } catch (error) {
      console.error('Error deleting sales order:', error)
    }
  }

  const resetForm = () => {
    setFormData({
      customer_id: '',
      delivery_date: '',
      route_id: '',
      notes: '',
      items: [],
    })
    setEditingOrder(null)
    setShowAddForm(false)
    setShowProductSearch(false)
    setProductSearch('')
  }

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(productSearch.toLowerCase()) ||
    product.sku.toLowerCase().includes(productSearch.toLowerCase())
  )

  const filteredOrders = salesOrders.filter(order =>
    order.so_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (order.customer_name && order.customer_name.toLowerCase().includes(searchTerm.toLowerCase()))
  )

  const { subtotal, taxAmount, totalAmount } = calculateTotals()

  return (
    <DashboardLayout
      title="Sales Orders Management"
      subtitle="Create and manage customer sales orders"
      actions={
        <Button onClick={() => setShowAddForm(true)}>
          <PlusIcon className="h-5 w-5 mr-2" />
          New Sales Order
        </Button>
      }
    >
      <div className="space-y-6">
        {/* Search Bar */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <Input
              type="text"
              placeholder="Search orders by number or customer name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Add/Edit Form */}
        {showAddForm && (
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              {editingOrder ? 'Edit Sales Order' : 'Create New Sales Order'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Customer *
                  </label>
                  <select
                    value={formData.customer_id}
                    onChange={(e) => {
                      const customer = customers.find(c => c.id === e.target.value)
                      setFormData({ 
                        ...formData, 
                        customer_id: e.target.value,
                        route_id: customer?.route_id || ''
                      })
                    }}
                    className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select a customer</option>
                    {customers.map((customer) => (
                      <option key={customer.id} value={customer.id}>
                        {customer.name}
                      </option>
                    ))}
                  </select>
                </div>
                <Input
                  label="Delivery Date"
                  type="date"
                  value={formData.delivery_date}
                  onChange={(e) => setFormData({ ...formData, delivery_date: e.target.value })}
                />
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Route
                  </label>
                  <select
                    value={formData.route_id}
                    onChange={(e) => setFormData({ ...formData, route_id: e.target.value })}
                    className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select a route</option>
                    {routes.map((route) => (
                      <option key={route.id} value={route.id}>
                        {route.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Product Selection */}
              <div>
                <div className="flex justify-between items-center mb-3">
                  <label className="block text-sm font-medium text-gray-700">
                    Order Items *
                  </label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowProductSearch(!showProductSearch)}
                  >
                    <PlusIcon className="h-4 w-4 mr-1" />
                    Add Product
                  </Button>
                </div>

                {/* Product Search */}
                {showProductSearch && (
                  <div className="mb-4 p-4 border border-gray-200 rounded-lg">
                    <div className="relative mb-3">
                      <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <Input
                        type="text"
                        placeholder="Search products by name or SKU..."
                        value={productSearch}
                        onChange={(e) => setProductSearch(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    <div className="max-h-40 overflow-y-auto">
                      {filteredProducts.map((product) => (
                        <div
                          key={product.id}
                          className="flex justify-between items-center p-2 hover:bg-gray-50 cursor-pointer rounded"
                          onClick={() => addProductToOrder(product)}
                        >
                          <div>
                            <div className="font-medium">{product.name}</div>
                            <div className="text-sm text-gray-500">{product.sku}</div>
                          </div>
                          <div className="text-right">
                            <div className="font-medium">{formatCurrency(product.unit_price)}</div>
                            <div className="text-sm text-gray-500">per {product.unit_of_measure}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Order Items */}
                {formData.items.length > 0 && (
                  <div className="border border-gray-200 rounded-lg overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Unit Price</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Action</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {formData.items.map((item) => (
                          <tr key={item.product_id}>
                            <td className="px-4 py-3">
                              <div className="font-medium">{item.product_name}</div>
                              <div className="text-sm text-gray-500">{item.product_sku}</div>
                            </td>
                            <td className="px-4 py-3">
                              <Input
                                type="number"
                                min="1"
                                value={item.quantity}
                                onChange={(e) => updateItemQuantity(item.product_id, parseInt(e.target.value) || 0)}
                                className="w-20"
                              />
                            </td>
                            <td className="px-4 py-3">{formatCurrency(item.unit_price)}</td>
                            <td className="px-4 py-3 font-medium">{formatCurrency(item.total_price)}</td>
                            <td className="px-4 py-3 text-right">
                              <button
                                type="button"
                                onClick={() => removeItem(item.product_id)}
                                className="text-red-600 hover:text-red-900"
                              >
                                <XMarkIcon className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    
                    {/* Order Totals */}
                    <div className="bg-gray-50 px-4 py-3">
                      <div className="flex justify-end space-y-1">
                        <div className="text-right">
                          <div className="flex justify-between w-64">
                            <span>Subtotal:</span>
                            <span>{formatCurrency(subtotal)}</span>
                          </div>
                          <div className="flex justify-between w-64">
                            <span>Tax (16%):</span>
                            <span>{formatCurrency(taxAmount)}</span>
                          </div>
                          {(() => {
                            const selectedCustomer = customers.find(c => c.id === formData.customer_id)
                            const payoutAmount = selectedCustomer?.payout_amount || 0
                            const arrearsAmount = selectedCustomer?.arrears_amount || 0
                            const adjustedTotal = totalAmount - payoutAmount + arrearsAmount
                            
                            return (
                              <>
                                {payoutAmount > 0 && (
                                  <div className="flex justify-between w-64 text-green-600">
                                    <span>Payout (Incentive):</span>
                                    <span>-{formatCurrency(payoutAmount)}</span>
                                  </div>
                                )}
                                {arrearsAmount > 0 && (
                                  <div className="flex justify-between w-64 text-red-600">
                                    <span>Arrears:</span>
                                    <span>+{formatCurrency(arrearsAmount)}</span>
                                  </div>
                                )}
                                <div className="flex justify-between w-64 font-bold text-lg border-t pt-1">
                                  <span>Final Total:</span>
                                  <span>{formatCurrency(adjustedTotal)}</span>
                                </div>
                              </>
                            )
                          })()}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <Input
                label="Notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Additional notes or instructions"
              />

              <div className="flex space-x-3">
                <Button type="submit" disabled={formData.items.length === 0}>
                  {editingOrder ? 'Update Order' : 'Create Order'}
                </Button>
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Orders Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Sales Orders ({filteredOrders.length})</h3>
          </div>
          
          {loading ? (
            <div className="p-6 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-2 text-gray-500">Loading sales orders...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="p-6 text-center">
              <ShoppingCartIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No sales orders found</p>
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
                      Route
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Amount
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
                  {filteredOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{order.so_number}</div>
                          <div className="text-sm text-gray-500">{new Date(order.order_date).toLocaleDateString()}</div>
                          {order.delivery_date && (
                            <div className="text-sm text-gray-500">Delivery: {new Date(order.delivery_date).toLocaleDateString()}</div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{order.customer_name || '-'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{order.route_name || '-'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{formatCurrency(order.total_amount)}</div>
                        <div className="text-sm text-gray-500">{order.items?.length || 0} items</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="space-y-1">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(order.status)}`}>
                            {order.status}
                          </span>
                          <div>
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(order.payment_status)}`}>
                              {order.payment_status}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-2">
                          <button
                            onClick={() => handleEdit(order)}
                            className="text-blue-600 hover:text-blue-900"
                            title="Edit order"
                          >
                            <PencilIcon className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(order.id)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete order"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}