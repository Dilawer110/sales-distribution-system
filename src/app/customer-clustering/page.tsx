'use client'

import { useState, useEffect } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { supabase } from '@/lib/supabase'
import { formatCurrency } from '@/lib/utils'
import { generateMockCustomers, MockCustomer as GeneratedCustomer } from '@/lib/mockDataGenerator'
import {
  ChevronRightIcon,
  ChevronLeftIcon,
  ChevronDoubleRightIcon,
  ChevronDoubleLeftIcon,
  MagnifyingGlassIcon,
  UserGroupIcon,
  MapPinIcon,
  PlusIcon,
  TrashIcon,
  CheckIcon,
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
  customers: Customer[]
  order_booker_id: string | null
  salesman_id: string | null
  is_active: boolean
  created_at: string
}

interface MasterRoute {
  id: string
  name: string
  description: string | null
  routes: Route[]
  total_customers: number
  is_active: boolean
  created_at: string
}

interface CustomerGroup {
  id: string
  name: string
  customers: Customer[]
  created_at: string
}

export default function CustomerClusteringPage() {
  const [availableCustomers, setAvailableCustomers] = useState<Customer[]>([])
  const [selectedCustomers, setSelectedCustomers] = useState<Customer[]>([])
  const [availableRoutes, setAvailableRoutes] = useState<Route[]>([])
  const [selectedRoutes, setSelectedRoutes] = useState<Route[]>([])
  const [masterRoutes, setMasterRoutes] = useState<MasterRoute[]>([])
  const [customerGroups, setCustomerGroups] = useState<CustomerGroup[]>([])
  
  const [searchAvailable, setSearchAvailable] = useState('')
  const [searchSelected, setSearchSelected] = useState('')
  const [searchRoutes, setSearchRoutes] = useState('')
  
  const [selectedAvailableIds, setSelectedAvailableIds] = useState<Set<string>>(new Set())
  const [selectedSelectedIds, setSelectedSelectedIds] = useState<Set<string>>(new Set())
  const [selectedRouteIds, setSelectedRouteIds] = useState<Set<string>>(new Set())
  
  const [activeTab, setActiveTab] = useState<'customers' | 'routes' | 'master-routes'>('customers')
  const [groupName, setGroupName] = useState('')
  const [routeName, setRouteName] = useState('')
  const [masterRouteName, setMasterRouteName] = useState('')
  
  const [loading, setLoading] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')

  // Generate comprehensive mock data for testing
  const mockCustomers: Customer[] = generateMockCustomers().map(customer => ({
    ...customer,
    route_name: customer.route_name || undefined,
    supplyman_name: customer.supplyman_name || null
  }))

  useEffect(() => {
    loadCustomers()
    loadRoutes()
    loadMasterRoutes()
  }, [])

  const loadCustomers = async () => {
    try {
      setLoading(true)
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
      if (supabaseUrl.includes('placeholder')) {
        setAvailableCustomers(mockCustomers)
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .eq('is_active', true)
        .order('name')

      if (!error) {
        setAvailableCustomers(data || [])
      }
    } catch (error) {
      console.error('Error loading customers:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadRoutes = async () => {
    // Mock routes for development
    const mockRoutes: Route[] = [
      {
        id: '1',
        name: 'Route A - Central Lahore',
        description: 'Central business district route',
        customers: [],
        order_booker_id: null,
        salesman_id: null,
        is_active: true,
        created_at: new Date().toISOString(),
      },
      {
        id: '2',
        name: 'Route B - South Lahore',
        description: 'Southern residential areas',
        customers: [],
        order_booker_id: null,
        salesman_id: null,
        is_active: true,
        created_at: new Date().toISOString(),
      },
    ]
    setAvailableRoutes(mockRoutes)
  }

  const loadMasterRoutes = async () => {
    // Mock master routes for development
    const mockMasterRoutes: MasterRoute[] = [
      {
        id: '1',
        name: 'Lahore Region',
        description: 'Complete Lahore coverage',
        routes: [],
        total_customers: 0,
        is_active: true,
        created_at: new Date().toISOString(),
      },
    ]
    setMasterRoutes(mockMasterRoutes)
  }

  // Filter functions
  const filteredAvailableCustomers = availableCustomers.filter(customer =>
    customer.name.toLowerCase().includes(searchAvailable.toLowerCase()) ||
    customer.email?.toLowerCase().includes(searchAvailable.toLowerCase()) ||
    customer.phone?.includes(searchAvailable) ||
    customer.channel?.toLowerCase().includes(searchAvailable.toLowerCase()) ||
    customer.customer_class?.toLowerCase().includes(searchAvailable.toLowerCase())
  )

  const filteredSelectedCustomers = selectedCustomers.filter(customer =>
    customer.name.toLowerCase().includes(searchSelected.toLowerCase()) ||
    customer.email?.toLowerCase().includes(searchSelected.toLowerCase()) ||
    customer.phone?.includes(searchSelected) ||
    customer.channel?.toLowerCase().includes(searchSelected.toLowerCase()) ||
    customer.customer_class?.toLowerCase().includes(searchSelected.toLowerCase())
  )

  const filteredAvailableRoutes = availableRoutes.filter(route =>
    route.name.toLowerCase().includes(searchRoutes.toLowerCase()) ||
    route.description?.toLowerCase().includes(searchRoutes.toLowerCase())
  )

  // Selection handlers
  const handleAvailableCustomerSelect = (customerId: string, checked: boolean) => {
    const newSelected = new Set(selectedAvailableIds)
    if (checked) {
      newSelected.add(customerId)
    } else {
      newSelected.delete(customerId)
    }
    setSelectedAvailableIds(newSelected)
  }

  const handleSelectedCustomerSelect = (customerId: string, checked: boolean) => {
    const newSelected = new Set(selectedSelectedIds)
    if (checked) {
      newSelected.add(customerId)
    } else {
      newSelected.delete(customerId)
    }
    setSelectedSelectedIds(newSelected)
  }

  const handleRouteSelect = (routeId: string, checked: boolean) => {
    const newSelected = new Set(selectedRouteIds)
    if (checked) {
      newSelected.add(routeId)
    } else {
      newSelected.delete(routeId)
    }
    setSelectedRouteIds(newSelected)
  }

  // Transfer functions
  const moveSelectedToRight = () => {
    const customersToMove = availableCustomers.filter(c => selectedAvailableIds.has(c.id))
    setSelectedCustomers([...selectedCustomers, ...customersToMove])
    setAvailableCustomers(availableCustomers.filter(c => !selectedAvailableIds.has(c.id)))
    setSelectedAvailableIds(new Set())
  }

  const moveSelectedToLeft = () => {
    const customersToMove = selectedCustomers.filter(c => selectedSelectedIds.has(c.id))
    setAvailableCustomers([...availableCustomers, ...customersToMove])
    setSelectedCustomers(selectedCustomers.filter(c => !selectedSelectedIds.has(c.id)))
    setSelectedSelectedIds(new Set())
  }

  const moveAllToRight = () => {
    setSelectedCustomers([...selectedCustomers, ...availableCustomers])
    setAvailableCustomers([])
    setSelectedAvailableIds(new Set())
  }

  const moveAllToLeft = () => {
    setAvailableCustomers([...availableCustomers, ...selectedCustomers])
    setSelectedCustomers([])
    setSelectedSelectedIds(new Set())
  }

  const moveRoutesToMaster = () => {
    const routesToMove = availableRoutes.filter(r => selectedRouteIds.has(r.id))
    setSelectedRoutes([...selectedRoutes, ...routesToMove])
    setAvailableRoutes(availableRoutes.filter(r => !selectedRouteIds.has(r.id)))
    setSelectedRouteIds(new Set())
  }

  const moveRoutesFromMaster = () => {
    setAvailableRoutes([...availableRoutes, ...selectedRoutes])
    setSelectedRoutes([])
  }

  // Save functions
  const saveCustomerGroup = async () => {
    if (!groupName.trim() || selectedCustomers.length === 0) {
      setSaveMessage('Please enter a group name and select customers')
      setTimeout(() => setSaveMessage(''), 3000)
      return
    }

    const newGroup: CustomerGroup = {
      id: Date.now().toString(),
      name: groupName,
      customers: selectedCustomers,
      created_at: new Date().toISOString(),
    }

    setCustomerGroups([...customerGroups, newGroup])
    setSaveMessage(`Customer group "${groupName}" saved successfully!`)
    setTimeout(() => setSaveMessage(''), 3000)
    setGroupName('')
  }

  const createRoute = async () => {
    if (!routeName.trim() || selectedCustomers.length < 5) {
      setSaveMessage('Please enter a route name and select at least 5 customers')
      setTimeout(() => setSaveMessage(''), 3000)
      return
    }

    const newRoute: Route = {
      id: Date.now().toString(),
      name: routeName,
      description: `Route with ${selectedCustomers.length} customers`,
      customers: selectedCustomers,
      order_booker_id: null,
      salesman_id: null,
      is_active: true,
      created_at: new Date().toISOString(),
    }

    setAvailableRoutes([...availableRoutes, newRoute])
    setSaveMessage(`Route "${routeName}" created successfully with ${selectedCustomers.length} customers!`)
    setTimeout(() => setSaveMessage(''), 3000)
    setRouteName('')
    setSelectedCustomers([])
  }

  const createMasterRoute = async () => {
    if (!masterRouteName.trim() || selectedRoutes.length === 0) {
      setSaveMessage('Please enter a master route name and select routes')
      setTimeout(() => setSaveMessage(''), 3000)
      return
    }

    const totalCustomers = selectedRoutes.reduce((sum, route) => sum + route.customers.length, 0)
    
    const newMasterRoute: MasterRoute = {
      id: Date.now().toString(),
      name: masterRouteName,
      description: `Master route with ${selectedRoutes.length} routes and ${totalCustomers} customers`,
      routes: selectedRoutes,
      total_customers: totalCustomers,
      is_active: true,
      created_at: new Date().toISOString(),
    }

    setMasterRoutes([...masterRoutes, newMasterRoute])
    setSaveMessage(`Master route "${masterRouteName}" created successfully!`)
    setTimeout(() => setSaveMessage(''), 3000)
    setMasterRouteName('')
    setSelectedRoutes([])
  }

  return (
    <DashboardLayout
      title="Customer Clustering & Route Management"
      subtitle="Organize customers into groups and create optimized routes"
    >
      <div className="space-y-6">
        {/* Save Message */}
        {saveMessage && (
          <div className={`p-4 rounded-md ${
            saveMessage.includes('successfully') ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
          }`}>
            {saveMessage}
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8 px-6" aria-label="Tabs">
              {[
                { id: 'customers', name: 'Customer Grouping', icon: UserGroupIcon },
                { id: 'routes', name: 'Route Formation', icon: MapPinIcon },
                { id: 'master-routes', name: 'Master Routes', icon: MapPinIcon },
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
            {/* Customer Grouping Tab */}
            {activeTab === 'customers' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-medium text-gray-900">Customer Grouping Interface</h3>
                  <div className="flex space-x-3">
                    <Input
                      placeholder="Group name"
                      value={groupName}
                      onChange={(e) => setGroupName(e.target.value)}
                      className="w-48"
                    />
                    <Button onClick={saveCustomerGroup} disabled={!groupName.trim() || selectedCustomers.length === 0}>
                      <PlusIcon className="h-4 w-4 mr-2" />
                      Save Group
                    </Button>
                    <Input
                      placeholder="Route name"
                      value={routeName}
                      onChange={(e) => setRouteName(e.target.value)}
                      className="w-48"
                    />
                    <Button 
                      onClick={createRoute} 
                      disabled={!routeName.trim() || selectedCustomers.length < 5}
                      variant={selectedCustomers.length >= 5 ? 'primary' : 'outline'}
                    >
                      <MapPinIcon className="h-4 w-4 mr-2" />
                      Create Route ({selectedCustomers.length}/5 min)
                    </Button>
                  </div>
                </div>

                {/* Dual Panel Interface */}
                <div className="grid grid-cols-12 gap-4">
                  {/* Available Customers Panel */}
                  <div className="col-span-5">
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="font-medium text-gray-900">Available Customers ({filteredAvailableCustomers.length})</h4>
                        <div className="relative">
                          <MagnifyingGlassIcon className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                          <input
                            type="text"
                            placeholder="Search customers..."
                            value={searchAvailable}
                            onChange={(e) => setSearchAvailable(e.target.value)}
                            className="pl-9 pr-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-blue-500 focus:border-blue-500"
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2 max-h-96 overflow-y-auto">
                        {filteredAvailableCustomers.map((customer) => (
                          <div key={customer.id} className="flex items-center p-3 bg-white rounded border hover:bg-gray-50">
                            <input
                              type="checkbox"
                              checked={selectedAvailableIds.has(customer.id)}
                              onChange={(e) => handleAvailableCustomerSelect(customer.id, e.target.checked)}
                              className="mr-3 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-sm text-gray-900 truncate">{customer.name}</div>
                              <div className="text-xs text-gray-500">{customer.channel} • {customer.customer_class}</div>
                              <div className="text-xs text-gray-400 truncate">{customer.address}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Transfer Buttons */}
                  <div className="col-span-2 flex flex-col justify-center items-center space-y-2">
                    <Button
                      onClick={moveSelectedToRight}
                      disabled={selectedAvailableIds.size === 0}
                      variant="outline"
                      className="w-full"
                    >
                      <ChevronRightIcon className="h-4 w-4" />
                    </Button>
                    <Button
                      onClick={moveAllToRight}
                      disabled={availableCustomers.length === 0}
                      variant="outline"
                      className="w-full"
                    >
                      <ChevronDoubleRightIcon className="h-4 w-4" />
                    </Button>
                    <Button
                      onClick={moveSelectedToLeft}
                      disabled={selectedSelectedIds.size === 0}
                      variant="outline"
                      className="w-full"
                    >
                      <ChevronLeftIcon className="h-4 w-4" />
                    </Button>
                    <Button
                      onClick={moveAllToLeft}
                      disabled={selectedCustomers.length === 0}
                      variant="outline"
                      className="w-full"
                    >
                      <ChevronDoubleLeftIcon className="h-4 w-4" />
                    </Button>
                  </div>

                  {/* Selected Customers Panel */}
                  <div className="col-span-5">
                    <div className="bg-blue-50 rounded-lg p-4">
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="font-medium text-gray-900">Selected Customers ({filteredSelectedCustomers.length})</h4>
                        <div className="relative">
                          <MagnifyingGlassIcon className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                          <input
                            type="text"
                            placeholder="Search selected..."
                            value={searchSelected}
                            onChange={(e) => setSearchSelected(e.target.value)}
                            className="pl-9 pr-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-blue-500 focus:border-blue-500"
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2 max-h-96 overflow-y-auto">
                        {filteredSelectedCustomers.map((customer) => (
                          <div key={customer.id} className="flex items-center p-3 bg-white rounded border hover:bg-gray-50">
                            <input
                              type="checkbox"
                              checked={selectedSelectedIds.has(customer.id)}
                              onChange={(e) => handleSelectedCustomerSelect(customer.id, e.target.checked)}
                              className="mr-3 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-sm text-gray-900 truncate">{customer.name}</div>
                              <div className="text-xs text-gray-500">{customer.channel} • {customer.customer_class}</div>
                              <div className="text-xs text-gray-400 truncate">{customer.address}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Customer Groups Summary */}
                {customerGroups.length > 0 && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 mb-3">Saved Customer Groups</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {customerGroups.map((group) => (
                        <div key={group.id} className="bg-white p-3 rounded border">
                          <div className="font-medium text-sm text-gray-900">{group.name}</div>
                          <div className="text-xs text-gray-500">{group.customers.length} customers</div>
                          <div className="text-xs text-gray-400">{new Date(group.created_at).toLocaleDateString()}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Route Formation Tab */}
            {activeTab === 'routes' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-medium text-gray-900">Route Formation</h3>
                  <div className="flex space-x-3">
                    <Input
                      placeholder="Master route name"
                      value={masterRouteName}
                      onChange={(e) => setMasterRouteName(e.target.value)}
                      className="w-48"
                    />
                    <Button 
                      onClick={createMasterRoute} 
                      disabled={!masterRouteName.trim() || selectedRoutes.length === 0}
                    >
                      <MapPinIcon className="h-4 w-4 mr-2" />
                      Create Master Route
                    </Button>
                  </div>
                </div>

                {/* Route Transfer Interface */}
                <div className="grid grid-cols-12 gap-4">
                  {/* Available Routes */}
                  <div className="col-span-5">
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="font-medium text-gray-900">Available Routes ({filteredAvailableRoutes.length})</h4>
                        <div className="relative">
                          <MagnifyingGlassIcon className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                          <input
                            type="text"
                            placeholder="Search routes..."
                            value={searchRoutes}
                            onChange={(e) => setSearchRoutes(e.target.value)}
                            className="pl-9 pr-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-blue-500 focus:border-blue-500"
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2 max-h-96 overflow-y-auto">
                        {filteredAvailableRoutes.map((route) => (
                          <div key={route.id} className="flex items-center p-3 bg-white rounded border hover:bg-gray-50">
                            <input
                              type="checkbox"
                              checked={selectedRouteIds.has(route.id)}
                              onChange={(e) => handleRouteSelect(route.id, e.target.checked)}
                              className="mr-3 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-sm text-gray-900 truncate">{route.name}</div>
                              <div className="text-xs text-gray-500">{route.customers.length} customers</div>
                              <div className="text-xs text-gray-400 truncate">{route.description}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Transfer Buttons */}
                  <div className="col-span-2 flex flex-col justify-center items-center space-y-2">
                    <Button
                      onClick={moveRoutesToMaster}
                      disabled={selectedRouteIds.size === 0}
                      variant="outline"
                      className="w-full"
                    >
                      <ChevronRightIcon className="h-4 w-4" />
                    </Button>
                    <Button
                      onClick={moveRoutesFromMaster}
                      disabled={selectedRoutes.length === 0}
                      variant="outline"
                      className="w-full"
                    >
                      <ChevronLeftIcon className="h-4 w-4" />
                    </Button>
                  </div>

                  {/* Selected Routes for Master Route */}
                  <div className="col-span-5">
                    <div className="bg-blue-50 rounded-lg p-4">
                      <h4 className="font-medium text-gray-900 mb-4">Selected Routes for Master Route ({selectedRoutes.length})</h4>
                      
                      <div className="space-y-2 max-h-96 overflow-y-auto">
                        {selectedRoutes.map((route) => (
                          <div key={route.id} className="flex items-center p-3 bg-white rounded border">
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-sm text-gray-900 truncate">{route.name}</div>
                              <div className="text-xs text-gray-500">{route.customers.length} customers</div>
                              <div className="text-xs text-gray-400 truncate">{route.description}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Master Routes Tab */}
            {activeTab === 'master-routes' && (
              <div className="space-y-6">
                <h3 className="text-lg font-medium text-gray-900">Master Routes Overview</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {masterRoutes.map((masterRoute) => (
                    <div key={masterRoute.id} className="bg-white border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium text-gray-900">{masterRoute.name}</h4>
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          masterRoute.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {masterRoute.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      
                      <div className="space-y-2 text-sm text-gray-600">
                        <div>Routes: {masterRoute.routes.length}</div>
                        <div>Total Customers: {masterRoute.total_customers}</div>
                        <div>Created: {new Date(masterRoute.created_at).toLocaleDateString()}</div>
                      </div>
                      
                      {masterRoute.description && (
                        <p className="mt-3 text-xs text-gray-500">{masterRoute.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}