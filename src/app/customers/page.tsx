'use client'

import { useState, useEffect } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { supabase } from '@/lib/supabase'
import { formatCurrency } from '@/lib/utils'
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  MagnifyingGlassIcon,
  UsersIcon,
} from '@heroicons/react/24/outline'

interface Customer {
  id: string
  name: string
  email: string | null
  phone: string | null
  address: string | null
  route_id: string | null
  route_name?: string
  master_route: string | null
  channel: string | null
  sub_channel: string | null
  order_booker_name: string | null
  supplyman_name: string | null
  customer_class: string | null
  credit_limit: number
  // Spare fields for future use
  customer_type: string | null
  customer_status: string | null
  discount_percentage: number
  group_a: string | null
  group_b: string | null
  // Financial fields
  payout_amount: number
  arrears_amount: number
  is_active: boolean
  created_at: string
  updated_at: string
}

interface Route {
  id: string
  name: string
  description: string | null
}

interface CustomerFormData {
  name: string
  email: string
  phone: string
  address: string
  route_id: string
  credit_limit: number
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [routes, setRoutes] = useState<Route[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    route_id: '',
    master_route: '',
    channel: '',
    sub_channel: '',
    order_booker_name: '',
    supplyman_name: '',
    customer_class: '',
    credit_limit: 0,
    // Spare fields for future use
    customer_type: '',
    customer_status: '',
    discount_percentage: 0,
    group_a: '',
    group_b: '',
    // Financial fields
    payout_amount: 0,
    arrears_amount: 0,
  })

  useEffect(() => {
    fetchCustomers()
    fetchRoutes()
  }, [])

  const fetchRoutes = async () => {
    try {
      // Check if we're in development mode with placeholder Supabase
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
      if (supabaseUrl.includes('placeholder')) {
        // Mock routes for development
        const mockRoutes: Route[] = [
          { id: '1', name: 'Model Town', description: 'Model Town delivery area' },
          { id: '2', name: 'Faisal Town', description: 'Faisal Town delivery area' },
          { id: '3', name: 'Allama Iqbal Town', description: 'Allama Iqbal Town delivery area' },
          { id: '4', name: 'Gulberg', description: 'Gulberg delivery area' },
          { id: '5', name: 'DHA', description: 'Defence Housing Authority area' },
        ]
        setRoutes(mockRoutes)
        return
      }

      const { data, error } = await supabase
        .from('routes')
        .select('*')
        .eq('is_active', true)
        .order('name')

      if (error) {
        console.error('Error fetching routes:', error)
      } else {
        setRoutes(data || [])
      }
    } catch (error) {
      console.error('Error fetching routes:', error)
    }
  }

  const fetchCustomers = async () => {
    try {
      setLoading(true)
      // Check if we're in development mode with placeholder Supabase
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
      if (supabaseUrl.includes('placeholder')) {
        // Mock data for development
        const mockCustomers: Customer[] = [
          {
            id: '1',
            name: 'ABC Electronics Ltd',
            email: 'contact@abcelectronics.com',
            phone: '+92-300-1234567',
            address: '123 Main Street, Model Town, Lahore',
            route_id: '1',
            route_name: 'Model Town',
            master_route: 'Lahore Central',
            channel: 'Retail',
            sub_channel: 'General Store',
            order_booker_name: 'Ahmed Ali',
            supplyman_name: 'Muhammad Hassan',
            customer_class: 'A',
            credit_limit: 500000,
            customer_type: 'Corporate',
        customer_status: 'Active',
        discount_percentage: 5.0,
        group_a: 'Electronics',
        group_b: 'Premium',
        payout_amount: 2500,
        arrears_amount: 0,
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
          {
            id: '2',
            name: 'XYZ Trading Company',
            email: 'info@xyztrading.com',
            phone: '+92-301-9876543',
            address: '456 Business Avenue, Faisal Town, Lahore',
            route_id: '2',
            route_name: 'Faisal Town',
            master_route: 'Lahore South',
            channel: 'Wholesale',
            sub_channel: 'Super Market',
            order_booker_name: 'Fatima Khan',
            supplyman_name: 'Ali Raza',
            customer_class: 'B',
            credit_limit: 300000,
            customer_type: 'SME',
        customer_status: 'Active',
        discount_percentage: 3.5,
        group_a: 'Trading',
        group_b: 'Standard',
        payout_amount: 0,
        arrears_amount: 1500,
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
          {
            id: '3',
            name: 'Tech Solutions Pvt Ltd',
            email: 'sales@techsolutions.com',
            phone: '+92-302-5555555',
            address: '789 Tech Park, Gulberg, Lahore',
            route_id: '4',
            route_name: 'Gulberg',
            master_route: 'Lahore North',
            channel: 'Modern Trade',
            sub_channel: 'Self Service Store',
            order_booker_name: 'Sara Ahmed',
            supplyman_name: 'Usman Sheikh',
            customer_class: 'A',
            credit_limit: 750000,
            customer_type: 'Corporate',
        customer_status: 'Active',
        discount_percentage: 7.5,
        group_a: 'Technology',
        group_b: 'Premium',
        payout_amount: 5000,
        arrears_amount: 2000,
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        ]
        setCustomers(mockCustomers)
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching customers:', error)
      } else {
        setCustomers(data || [])
      }
    } catch (error) {
      console.error('Error fetching customers:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Duplicate validation
    const isDuplicate = customers.some(customer => {
      if (editingCustomer && customer.id === editingCustomer.id) return false
      return (
        customer.name.toLowerCase() === formData.name.toLowerCase() ||
        (customer.email && formData.email && customer.email.toLowerCase() === formData.email.toLowerCase()) ||
        (customer.phone && formData.phone && customer.phone === formData.phone)
      )
    })

    if (isDuplicate) {
      alert('A customer with the same name, email, or phone number already exists!')
      return
    }
    
    // Check if we're in development mode
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
    if (supabaseUrl.includes('placeholder')) {
      // Mock add/edit for development
      const newCustomer: Customer = {
        id: editingCustomer?.id || Date.now().toString(),
        ...formData,
        is_active: true,
        created_at: editingCustomer?.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }

      if (editingCustomer) {
        setCustomers(customers.map(c => c.id === editingCustomer.id ? newCustomer : c))
      } else {
        setCustomers([newCustomer, ...customers])
      }

      resetForm()
      return
    }

    try {
      if (editingCustomer) {
        const { error } = await supabase
          .from('customers')
          .update(formData)
          .eq('id', editingCustomer.id)

        if (error) throw error
      } else {
        const { error } = await supabase
          .from('customers')
          .insert([formData])

        if (error) throw error
      }

      await fetchCustomers()
      resetForm()
    } catch (error) {
      console.error('Error saving customer:', error)
    }
  }

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer)
    setFormData({
      name: customer.name,
      email: customer.email || '',
      phone: customer.phone || '',
      address: customer.address || '',
      route_id: customer.route_id || '',
      master_route: customer.master_route || '',
      channel: customer.channel || '',
      sub_channel: customer.sub_channel || '',
      order_booker_name: customer.order_booker_name || '',
      supplyman_name: customer.supplyman_name || '',
      customer_class: customer.customer_class || '',
      credit_limit: customer.credit_limit,
      // Spare fields for future use
      customer_type: customer.customer_type || '',
      customer_status: customer.customer_status || '',
      discount_percentage: customer.discount_percentage || 0,
      group_a: customer.group_a || '',
      group_b: customer.group_b || '',
      // Financial fields
      payout_amount: customer.payout_amount || 0,
      arrears_amount: customer.arrears_amount || 0,
    })
    setShowAddForm(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this customer?')) return

    // Check if we're in development mode
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
    if (supabaseUrl.includes('placeholder')) {
      // Mock delete for development
      setCustomers(customers.filter(c => c.id !== id))
      return
    }

    try {
      const { error } = await supabase
        .from('customers')
        .delete()
        .eq('id', id)

      if (error) throw error
      await fetchCustomers()
    } catch (error) {
      console.error('Error deleting customer:', error)
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      address: '',
      route_id: '',
      master_route: '',
      channel: '',
      sub_channel: '',
      order_booker_name: '',
      supplyman_name: '',
      customer_class: '',
      credit_limit: 0,
      // Spare fields for future use
      customer_type: '',
      customer_status: '',
      discount_percentage: 0,
      group_a: '',
      group_b: '',
      // Financial fields
      payout_amount: 0,
      arrears_amount: 0,
    })
    setEditingCustomer(null)
    setShowAddForm(false)
  }

  const getRouteName = (routeId: string | null) => {
    if (!routeId) return '-'
    const route = routes.find(r => r.id === routeId)
    return route?.name || '-'
  }

  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (customer.email && customer.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (customer.phone && customer.phone.includes(searchTerm))
  )

  return (
    <DashboardLayout
      title="Customer Management"
      subtitle="Manage your customers and their information"
      actions={
        <Button onClick={() => setShowAddForm(true)}>
          <PlusIcon className="h-5 w-5 mr-2" />
          Add Customer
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
              placeholder="Search customers by name, email, or phone..."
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
              {editingCustomer ? 'Edit Customer' : 'Add New Customer'}
            </h3>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <Input
                label="Customer Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
              <Input
                label="Email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
              <Input
                label="Phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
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
              
              <Input
                label="Master Route"
                value={formData.master_route}
                onChange={(e) => setFormData({ ...formData, master_route: e.target.value })}
                placeholder="e.g., Lahore Central"
              />
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Channel
                </label>
                <select
                  value={formData.channel}
                  onChange={(e) => setFormData({ ...formData, channel: e.target.value })}
                  className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Channel</option>
                  <option value="Retail">Retail</option>
                  <option value="Wholesale">Wholesale</option>
                  <option value="Modern Trade">Modern Trade</option>
                  <option value="Key Accounts">Key Accounts</option>
                  <option value="HORECA">HORECA</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Sub Channel
                </label>
                <select
                  value={formData.sub_channel}
                  onChange={(e) => setFormData({ ...formData, sub_channel: e.target.value })}
                  className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Sub Channel</option>
                  <option value="General Store">General Store</option>
                  <option value="Kiryana Store">Kiryana Store</option>
                  <option value="Medical Store">Medical Store</option>
                  <option value="Pan Shop">Pan Shop</option>
                  <option value="Kiosk">Kiosk</option>
                  <option value="Self Service Store">Self Service Store</option>
                  <option value="Super Market">Super Market</option>
                  <option value="Bakery">Bakery</option>
                  <option value="Petromart">Petromart</option>
                </select>
              </div>
              
              <Input
                label="Order Booker Name"
                value={formData.order_booker_name}
                onChange={(e) => setFormData({ ...formData, order_booker_name: e.target.value })}
                placeholder="Enter order booker name"
              />
              
              <Input
                label="Supplyman Name"
                value={formData.supplyman_name}
                onChange={(e) => setFormData({ ...formData, supplyman_name: e.target.value })}
                placeholder="Enter supplyman name"
              />
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Customer Class
                </label>
                <select
                  value={formData.customer_class}
                  onChange={(e) => setFormData({ ...formData, customer_class: e.target.value })}
                  className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Class</option>
                  <option value="A">Class A</option>
                  <option value="B">Class B</option>
                  <option value="C">Class C</option>
                  <option value="D">Class D</option>
                </select>
              </div>
              
              <Input
                    label="Credit Limit (PKR)"
                    type="number"
                    value={formData.credit_limit}
                    onChange={(e) => setFormData({ ...formData, credit_limit: parseFloat(e.target.value) || 0 })}
                  />
                  
                  <div className="md:col-span-2 lg:col-span-3">
                    <Input
                      label="Address"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    />
                  </div>
                  
                  {/* Additional Fields Section */}
                  <div className="md:col-span-2 lg:col-span-3">
                    <hr className="my-4" />
                    <h4 className="text-md font-medium text-gray-900 mb-4">Additional Fields (Optional)</h4>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Customer Type
                    </label>
                    <select
                      value={formData.customer_type}
                      onChange={(e) => setFormData({ ...formData, customer_type: e.target.value })}
                      className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select Type</option>
                      <option value="Corporate">Corporate</option>
                      <option value="SME">SME</option>
                      <option value="Individual">Individual</option>
                      <option value="Government">Government</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Customer Status
                    </label>
                    <select
                      value={formData.customer_status}
                      onChange={(e) => setFormData({ ...formData, customer_status: e.target.value })}
                      className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select Status</option>
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                      <option value="Pending">Pending</option>
                      <option value="Suspended">Suspended</option>
                      <option value="Blacklisted">Blacklisted</option>
                    </select>
                  </div>
                  
                  <Input
                    label="Discount Percentage (%)"
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={formData.discount_percentage}
                    onChange={(e) => setFormData({ ...formData, discount_percentage: parseFloat(e.target.value) || 0 })}
                    placeholder="0.0"
                  />
                  
                  <Input
                    label="Group A"
                    value={formData.group_a}
                    onChange={(e) => setFormData({ ...formData, group_a: e.target.value })}
                    placeholder="e.g., Electronics, Trading"
                  />
                  
                  <Input
                     label="Group B"
                     value={formData.group_b}
                     onChange={(e) => setFormData({ ...formData, group_b: e.target.value })}
                     placeholder="e.g., Premium, Standard"
                   />
                   
                   {/* Financial Fields */}
                   <div className="md:col-span-2 lg:col-span-3">
                     <hr className="my-4" />
                     <h4 className="text-md font-medium text-gray-900 mb-4">Financial Fields</h4>
                   </div>
                   
                   <Input
                     label="Payout Amount (PKR)"
                     type="number"
                     min="0"
                     step="0.01"
                     value={formData.payout_amount}
                     onChange={(e) => setFormData({ ...formData, payout_amount: parseFloat(e.target.value) || 0 })}
                     placeholder="Incentive amount to reduce from invoice"
                   />
                   
                   <Input
                     label="Arrears Amount (PKR)"
                     type="number"
                     min="0"
                     step="0.01"
                     value={formData.arrears_amount}
                     onChange={(e) => setFormData({ ...formData, arrears_amount: parseFloat(e.target.value) || 0 })}
                     placeholder="Outstanding amount to add to invoice"
                   />
              <div className="md:col-span-2 lg:col-span-3 flex space-x-3">
                <Button type="submit">
                  {editingCustomer ? 'Update Customer' : 'Add Customer'}
                </Button>
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Customers Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Customers ({filteredCustomers.length})</h3>
          </div>
          
          {loading ? (
            <div className="p-6 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-2 text-gray-500">Loading customers...</p>
            </div>
          ) : filteredCustomers.length === 0 ? (
            <div className="p-6 text-center">
              <UsersIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No customers found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Customer
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Contact
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Channel
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Route
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Class
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Credit Limit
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
                  {filteredCustomers.map((customer) => (
                    <tr key={customer.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{customer.name}</div>
                          <div className="text-sm text-gray-500">{customer.address}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{customer.email || '-'}</div>
                        <div className="text-sm text-gray-500">{customer.phone || '-'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{customer.channel || '-'}</div>
                        <div className="text-sm text-gray-500">{customer.sub_channel || '-'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {customer.route_name || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          customer.customer_class === 'A' ? 'bg-green-100 text-green-800' :
                          customer.customer_class === 'B' ? 'bg-blue-100 text-blue-800' :
                          customer.customer_class === 'C' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {customer.customer_class || '-'}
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
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-2">
                          <button
                            onClick={() => handleEdit(customer)}
                            className="text-blue-600 hover:text-blue-900"
                            title="Edit customer"
                          >
                            <PencilIcon className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(customer.id)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete customer"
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