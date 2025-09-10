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
  ClipboardDocumentListIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline'

interface Product {
  id: string
  name: string
  sku: string
  cost_price: number
  unit_of_measure: string
}

interface Supplier {
  id: string
  name: string
  contact_person: string | null
  email: string | null
  phone: string | null
}

interface PurchaseOrderItem {
  id?: string
  product_id: string
  product_name?: string
  product_sku?: string
  quantity: number
  unit_price: number
  total_price: number
  received_quantity?: number
}

interface PurchaseOrder {
  id: string
  po_number: string
  supplier_id: string | null
  supplier_name?: string
  status: 'draft' | 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled'
  order_date: string
  expected_delivery_date: string | null
  total_amount: number
  notes: string | null
  created_at: string
  items?: PurchaseOrderItem[]
}

interface PurchaseOrderFormData {
  supplier_id: string
  expected_delivery_date: string
  notes: string
  items: PurchaseOrderItem[]
}

export default function PurchaseOrdersPage() {
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([])
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingOrder, setEditingOrder] = useState<PurchaseOrder | null>(null)
  const [formData, setFormData] = useState<PurchaseOrderFormData>({
    supplier_id: '',
    expected_delivery_date: '',
    notes: '',
    items: [],
  })
  const [productSearch, setProductSearch] = useState('')
  const [showProductSearch, setShowProductSearch] = useState(false)

  useEffect(() => {
    fetchPurchaseOrders()
    fetchSuppliers()
    fetchProducts()
  }, [])

  const fetchPurchaseOrders = async () => {
    try {
      setLoading(true)
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
      if (supabaseUrl.includes('placeholder')) {
        // Mock data for development
        const mockOrders: PurchaseOrder[] = [
          {
            id: '1',
            po_number: 'PO-001',
            supplier_id: '1',
            supplier_name: 'Tech Distributors Ltd',
            status: 'confirmed',
            order_date: new Date().toISOString().split('T')[0],
            expected_delivery_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            total_amount: 150000,
            notes: 'Bulk order for Q1 inventory',
            created_at: new Date().toISOString(),
            items: [
              {
                id: '1',
                product_id: '1',
                product_name: 'Laptop Computer',
                product_sku: 'LAP-001',
                quantity: 10,
                unit_price: 60000,
                total_price: 600000,
                received_quantity: 0,
              },
            ],
          },
          {
            id: '2',
            po_number: 'PO-002',
            supplier_id: '2',
            supplier_name: 'Office Supplies Co',
            status: 'draft',
            order_date: new Date().toISOString().split('T')[0],
            expected_delivery_date: null,
            total_amount: 25000,
            notes: null,
            created_at: new Date().toISOString(),
            items: [
              {
                id: '2',
                product_id: '3',
                product_name: 'Printer Paper',
                product_sku: 'PPR-001',
                quantity: 100,
                unit_price: 400,
                total_price: 40000,
                received_quantity: 0,
              },
            ],
          },
        ]
        setPurchaseOrders(mockOrders)
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('purchase_orders')
        .select(`
          *,
          suppliers(name),
          purchase_order_items(
            *,
            products(name, sku)
          )
        `)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching purchase orders:', error)
      } else {
        setPurchaseOrders(data || [])
      }
    } catch (error) {
      console.error('Error fetching purchase orders:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchSuppliers = async () => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
    if (supabaseUrl.includes('placeholder')) {
      const mockSuppliers: Supplier[] = [
        { id: '1', name: 'Tech Distributors Ltd', contact_person: 'Ahmed Ali', email: 'ahmed@techdistributors.com', phone: '+92-300-1111111' },
        { id: '2', name: 'Office Supplies Co', contact_person: 'Sara Khan', email: 'sara@officesupplies.com', phone: '+92-301-2222222' },
        { id: '3', name: 'Furniture World', contact_person: 'Muhammad Hassan', email: 'hassan@furnitureworld.com', phone: '+92-302-3333333' },
      ]
      setSuppliers(mockSuppliers)
      return
    }

    try {
      const { data, error } = await supabase
        .from('suppliers')
        .select('*')
        .eq('is_active', true)
        .order('name')

      if (!error) setSuppliers(data || [])
    } catch (error) {
      console.error('Error fetching suppliers:', error)
    }
  }

  const fetchProducts = async () => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
    if (supabaseUrl.includes('placeholder')) {
      const mockProducts: Product[] = [
        { id: '1', name: 'Laptop Computer', sku: 'LAP-001', cost_price: 60000, unit_of_measure: 'pcs' },
        { id: '2', name: 'Office Chair', sku: 'CHR-001', cost_price: 12000, unit_of_measure: 'pcs' },
        { id: '3', name: 'Printer Paper', sku: 'PPR-001', cost_price: 400, unit_of_measure: 'ream' },
      ]
      setProducts(mockProducts)
      return
    }

    try {
      const { data, error } = await supabase
        .from('products')
        .select('id, name, sku, cost_price, unit_of_measure')
        .eq('is_active', true)
        .order('name')

      if (!error) setProducts(data || [])
    } catch (error) {
      console.error('Error fetching products:', error)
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
      const newItem: PurchaseOrderItem = {
        product_id: product.id,
        product_name: product.name,
        product_sku: product.sku,
        quantity: 1,
        unit_price: product.cost_price,
        total_price: product.cost_price,
        received_quantity: 0,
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

  const updateItemPrice = (productId: string, unitPrice: number) => {
    setFormData({
      ...formData,
      items: formData.items.map(item =>
        item.product_id === productId
          ? { ...item, unit_price: unitPrice, total_price: item.quantity * unitPrice }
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

  const calculateTotal = () => {
    return formData.items.reduce((sum, item) => sum + item.total_price, 0)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (formData.items.length === 0) {
      alert('Please add at least one item to the order')
      return
    }

    const totalAmount = calculateTotal()
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
    
    if (supabaseUrl.includes('placeholder')) {
      // Mock save for development
      const newOrder: PurchaseOrder = {
        id: editingOrder?.id || Date.now().toString(),
        po_number: editingOrder?.po_number || generateOrderNumber('PO'),
        supplier_id: formData.supplier_id,
        supplier_name: suppliers.find(s => s.id === formData.supplier_id)?.name,
        status: 'draft',
        order_date: new Date().toISOString().split('T')[0],
        expected_delivery_date: formData.expected_delivery_date || null,
        total_amount: totalAmount,
        notes: formData.notes || null,
        created_at: editingOrder?.created_at || new Date().toISOString(),
        items: formData.items,
      }

      if (editingOrder) {
        setPurchaseOrders(purchaseOrders.map(o => o.id === editingOrder.id ? newOrder : o))
      } else {
        setPurchaseOrders([newOrder, ...purchaseOrders])
      }

      resetForm()
      return
    }

    // Real Supabase implementation would go here
    try {
      // Implementation for real database
      resetForm()
    } catch (error) {
      console.error('Error saving purchase order:', error)
    }
  }

  const handleEdit = (order: PurchaseOrder) => {
    setEditingOrder(order)
    setFormData({
      supplier_id: order.supplier_id || '',
      expected_delivery_date: order.expected_delivery_date || '',
      notes: order.notes || '',
      items: order.items || [],
    })
    setShowAddForm(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this purchase order?')) return

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
    if (supabaseUrl.includes('placeholder')) {
      // Mock delete for development
      setPurchaseOrders(purchaseOrders.filter(o => o.id !== id))
      return
    }

    try {
      const { error } = await supabase
        .from('purchase_orders')
        .delete()
        .eq('id', id)

      if (error) throw error
      await fetchPurchaseOrders()
    } catch (error) {
      console.error('Error deleting purchase order:', error)
    }
  }

  const resetForm = () => {
    setFormData({
      supplier_id: '',
      expected_delivery_date: '',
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

  const filteredOrders = purchaseOrders.filter(order =>
    order.po_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (order.supplier_name && order.supplier_name.toLowerCase().includes(searchTerm.toLowerCase()))
  )

  const totalAmount = calculateTotal()

  return (
    <DashboardLayout
      title="Purchase Orders Management"
      subtitle="Create and manage supplier purchase orders"
      actions={
        <Button onClick={() => setShowAddForm(true)}>
          <PlusIcon className="h-5 w-5 mr-2" />
          New Purchase Order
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
              placeholder="Search orders by number or supplier name..."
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
              {editingOrder ? 'Edit Purchase Order' : 'Create New Purchase Order'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Supplier *
                  </label>
                  <select
                    value={formData.supplier_id}
                    onChange={(e) => setFormData({ ...formData, supplier_id: e.target.value })}
                    className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select a supplier</option>
                    {suppliers.map((supplier) => (
                      <option key={supplier.id} value={supplier.id}>
                        {supplier.name}
                      </option>
                    ))}
                  </select>
                </div>
                <Input
                  label="Expected Delivery Date"
                  type="date"
                  value={formData.expected_delivery_date}
                  onChange={(e) => setFormData({ ...formData, expected_delivery_date: e.target.value })}
                />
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

                {/* Searchable Product Dropdown */}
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
                            <div className="font-medium">{formatCurrency(product.cost_price)}</div>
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
                            <td className="px-4 py-3">
                              <Input
                                type="number"
                                min="0"
                                step="0.01"
                                value={item.unit_price}
                                onChange={(e) => updateItemPrice(item.product_id, parseFloat(e.target.value) || 0)}
                                className="w-24"
                              />
                            </td>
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
                    
                    {/* Order Total */}
                    <div className="bg-gray-50 px-4 py-3">
                      <div className="flex justify-end">
                        <div className="text-right">
                          <div className="flex justify-between w-48 font-bold text-lg">
                            <span>Total Amount:</span>
                            <span>{formatCurrency(totalAmount)}</span>
                          </div>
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
            <h3 className="text-lg font-medium text-gray-900">Purchase Orders ({filteredOrders.length})</h3>
          </div>
          
          {loading ? (
            <div className="p-6 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-2 text-gray-500">Loading purchase orders...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="p-6 text-center">
              <ClipboardDocumentListIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No purchase orders found</p>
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
                      Supplier
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Delivery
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
                          <div className="text-sm font-medium text-gray-900">{order.po_number}</div>
                          <div className="text-sm text-gray-500">{new Date(order.order_date).toLocaleDateString()}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{order.supplier_name || '-'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{formatCurrency(order.total_amount)}</div>
                        <div className="text-sm text-gray-500">{order.items?.length || 0} items</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(order.status)}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {order.expected_delivery_date 
                          ? new Date(order.expected_delivery_date).toLocaleDateString()
                          : 'Not set'
                        }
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