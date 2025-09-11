'use client'

import { useState, useEffect } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { supabase } from '@/lib/supabase'
import { useAuth, useRole } from '@/contexts/AuthContext'
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  MagnifyingGlassIcon,
  UsersIcon,
  ShieldCheckIcon,
  EyeIcon,
  EyeSlashIcon,
} from '@heroicons/react/24/outline'

interface UserProfile {
  id: string
  email: string
  full_name: string
  role: 'admin' | 'recovery_officer' | 'kpo' | 'manager' | 'order_booker' | 'deliveryman'
  phone: string | null
  address: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

interface UserFormData {
  email: string
  full_name: string
  role: 'admin' | 'recovery_officer' | 'kpo' | 'manager' | 'order_booker' | 'deliveryman'
  phone: string
  address: string
  password: string
}

interface RolePermission {
  role: string
  permissions: string[]
  description: string
}

const rolePermissions: RolePermission[] = [
  {
    role: 'admin',
    description: 'Full system access with all administrative privileges',
    permissions: [
      'Manage Users',
      'View All Reports',
      'Manage System Settings',
      'Create/Edit/Delete All Orders',
      'Manage Inventory',
      'Manage Suppliers & Customers',
      'Manage Routes',
      'Export Data',
    ],
  },
  {
    role: 'manager',
    description: 'Management level access with reporting and oversight capabilities',
    permissions: [
      'View All Reports',
      'Create/Edit Orders',
      'Manage Inventory',
      'Manage Customers',
      'View User Activities',
      'Export Data',
    ],
  },
  {
    role: 'recovery_officer',
    description: 'Recovery focused access for customer account management',
    permissions: [
      'Create/Edit Sales Orders',
      'Manage Customers',
      'View Inventory',
      'View Sales Reports',
      'Manage Routes',
    ],
  },
  {
    role: 'kpo',
    description: 'Key Performance Officer with operational access for day-to-day tasks',
    permissions: [
      'View Orders',
      'View Inventory',
      'Update Order Status',
      'View Basic Reports',
    ],
  },
  {
    role: 'order_booker',
    description: 'Order booking focused access for order management',
    permissions: [
      'Create Orders',
      'View Customers',
      'View Inventory',
      'View Order Reports',
    ],
  },
  {
    role: 'deliveryman',
    description: 'Delivery focused access for order fulfillment',
    permissions: [
      'View Orders',
      'Update Delivery Status',
      'View Routes',
      'View Customer Locations',
    ],
  },
]

export default function UserManagementPage() {
  const [users, setUsers] = useState<UserProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [showPermissions, setShowPermissions] = useState(false)
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState<UserFormData>({
    email: '',
    full_name: '',
    role: 'kpo',
    phone: '',
    address: '',
    password: '',
  })
  const [activeTab, setActiveTab] = useState<'users' | 'permissions'>('users')
  
  const { profile } = useAuth()
  const { isAdmin, isManager } = useRole()

  useEffect(() => {
    if (isAdmin() || isManager()) {
      fetchUsers()
    }
  }, [])

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
      if (supabaseUrl.includes('placeholder')) {
        // Mock data for development
        const mockUsers: UserProfile[] = [
          {
            id: '1',
            email: 'admin@company.com',
            full_name: 'System Administrator',
            role: 'admin',
            phone: '+92-300-1111111',
            address: '123 Admin Street, Lahore',
            is_active: true,
            created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
            updated_at: new Date().toISOString(),
          },
          {
            id: '2',
            email: 'manager@company.com',
            full_name: 'Sales Manager',
            role: 'manager',
            phone: '+92-301-2222222',
            address: '456 Manager Avenue, Lahore',
            is_active: true,
            created_at: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
            updated_at: new Date().toISOString(),
          },
          {
            id: '3',
            email: 'sales@company.com',
            full_name: 'Ahmed Ali',
            role: 'recovery_officer',
            phone: '+92-302-3333333',
            address: '789 Sales Road, Lahore',
            is_active: true,
            created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
            updated_at: new Date().toISOString(),
          },
          {
            id: '4',
            email: 'operator@company.com',
            full_name: 'Sara Khan',
            role: 'kpo',
            phone: '+92-303-4444444',
            address: '321 Operations Lane, Lahore',
            is_active: true,
            created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
            updated_at: new Date().toISOString(),
          },
          {
            id: '5',
            email: 'inactive@company.com',
            full_name: 'Inactive User',
            role: 'kpo',
            phone: null,
            address: null,
            is_active: false,
            created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
            updated_at: new Date().toISOString(),
          },
        ]
        setUsers(mockUsers)
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching users:', error)
      } else {
        setUsers(data || [])
      }
    } catch (error) {
      console.error('Error fetching users:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!editingUser && !formData.password) {
      alert('Password is required for new users')
      return
    }

    // Duplicate validation
    const isDuplicate = users.some(user => {
      if (editingUser && user.id === editingUser.id) return false
      return (
        user.email.toLowerCase() === formData.email.toLowerCase() ||
        user.full_name.toLowerCase() === formData.full_name.toLowerCase()
      )
    })

    if (isDuplicate) {
      alert('A user with the same email or full name already exists!')
      return
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
    
    if (supabaseUrl.includes('placeholder')) {
      // Mock save for development
      const newUser: UserProfile = {
        id: editingUser?.id || Date.now().toString(),
        email: formData.email,
        full_name: formData.full_name,
        role: formData.role,
        phone: formData.phone || null,
        address: formData.address || null,
        is_active: true,
        created_at: editingUser?.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }

      if (editingUser) {
        setUsers(users.map(u => u.id === editingUser.id ? newUser : u))
      } else {
        setUsers([newUser, ...users])
      }

      resetForm()
      return
    }

    try {
      if (editingUser) {
        // Update existing user
        const { error } = await supabase
          .from('profiles')
          .update({
            full_name: formData.full_name,
            role: formData.role,
            phone: formData.phone || null,
            address: formData.address || null,
          })
          .eq('id', editingUser.id)

        if (error) throw error
      } else {
        // Create new user (would need auth.admin.createUser in real implementation)
        console.log('Creating new user:', formData)
        // This would require server-side implementation
      }

      await fetchUsers()
      resetForm()
    } catch (error) {
      console.error('Error saving user:', error)
    }
  }

  const handleEdit = (user: UserProfile) => {
    setEditingUser(user)
    setFormData({
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      phone: user.phone || '',
      address: user.address || '',
      password: '',
    })
    setShowAddForm(true)
  }

  const handleToggleStatus = async (userId: string, currentStatus: boolean) => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
    
    if (supabaseUrl.includes('placeholder')) {
      // Mock toggle for development
      setUsers(users.map(u => 
        u.id === userId ? { ...u, is_active: !currentStatus, updated_at: new Date().toISOString() } : u
      ))
      return
    }

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ is_active: !currentStatus })
        .eq('id', userId)

      if (error) throw error
      await fetchUsers()
    } catch (error) {
      console.error('Error updating user status:', error)
    }
  }

  const handleDelete = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) return

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
    
    if (supabaseUrl.includes('placeholder')) {
      // Mock delete for development
      setUsers(users.filter(u => u.id !== userId))
      return
    }

    try {
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', userId)

      if (error) throw error
      await fetchUsers()
    } catch (error) {
      console.error('Error deleting user:', error)
    }
  }

  const resetForm = () => {
    setFormData({
      email: '',
      full_name: '',
      role: 'kpo',
      phone: '',
      address: '',
      password: '',
    })
    setEditingUser(null)
    setShowAddForm(false)
    setShowPassword(false)
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'bg-red-100 text-red-800'
      case 'manager':
        return 'bg-purple-100 text-purple-800'
      case 'recovery_officer':
        return 'bg-blue-100 text-blue-800'
      case 'kpo':
        return 'bg-green-100 text-green-800'
      case 'order_booker':
        return 'bg-yellow-100 text-yellow-800'
      case 'deliveryman':
        return 'bg-orange-100 text-orange-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const filteredUsers = users.filter(user =>
    user.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.role.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const activeUsers = users.filter(u => u.is_active).length
  const inactiveUsers = users.filter(u => u.is_active === false).length
  const adminCount = users.filter(u => u.role === 'admin').length
  const recoveryOfficerCount = users.filter(u => u.role === 'recovery_officer').length

  // Check if user has permission to access this page
  if (!isAdmin() && !isManager()) {
    return (
      <DashboardLayout title="Access Denied">
        <div className="text-center py-12">
          <ShieldCheckIcon className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Access Denied</h3>
          <p className="text-gray-500">You don't have permission to access user management.</p>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout
      title="User Management"
      subtitle="Manage system users and their roles & permissions"
      actions={
        <div className="flex space-x-2">
          <Button
            variant={activeTab === 'users' ? 'primary' : 'outline'}
            onClick={() => setActiveTab('users')}
          >
            Users
          </Button>
          <Button
            variant={activeTab === 'permissions' ? 'primary' : 'outline'}
            onClick={() => setActiveTab('permissions')}
          >
            Roles & Permissions
          </Button>
          {activeTab === 'users' && isAdmin() && (
            <Button onClick={() => setShowAddForm(true)}>
              <PlusIcon className="h-5 w-5 mr-2" />
              Add User
            </Button>
          )}
        </div>
      }
    >
      <div className="space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 p-3 rounded-md bg-blue-500">
                <UsersIcon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Users</p>
                <p className="text-2xl font-semibold text-gray-900">{users.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 p-3 rounded-md bg-green-500">
                <UsersIcon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Active Users</p>
                <p className="text-2xl font-semibold text-gray-900">{activeUsers}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 p-3 rounded-md bg-red-500">
                <ShieldCheckIcon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Administrators</p>
                <p className="text-2xl font-semibold text-gray-900">{adminCount}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 p-3 rounded-md bg-purple-500">
                <UsersIcon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Recovery Officers</p>
                <p className="text-2xl font-semibold text-gray-900">{recoveryOfficerCount}</p>
              </div>
            </div>
          </div>
        </div>

        {activeTab === 'users' ? (
          <>
            {/* Search Bar */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="relative">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search users by name, email, or role..."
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
                  {editingUser ? 'Edit User' : 'Add New User'}
                </h3>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Full Name"
                    value={formData.full_name}
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                    required
                  />
                  <Input
                    label="Email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    disabled={!!editingUser}
                    required
                  />
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Role
                    </label>
                    <select
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value as any })}
                      className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      <option value="kpo">KPO</option>
                      <option value="recovery_officer">Recovery Officer</option>
                      <option value="order_booker">Order Booker</option>
                      <option value="deliveryman">Deliveryman</option>
                      <option value="manager">Manager</option>
                      {isAdmin() && <option value="admin">Administrator</option>}
                    </select>
                  </div>
                  <Input
                    label="Phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                  <div className="md:col-span-2">
                    <Input
                      label="Address"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    />
                  </div>
                  {!editingUser && (
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Password
                      </label>
                      <div className="relative">
                        <Input
                          type={showPassword ? 'text' : 'password'}
                          value={formData.password}
                          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                          placeholder="Enter password for new user"
                          required={!editingUser}
                          className="pr-10"
                        />
                        <button
                          type="button"
                          className="absolute inset-y-0 right-0 pr-3 flex items-center"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? (
                            <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                          ) : (
                            <EyeIcon className="h-5 w-5 text-gray-400" />
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                  <div className="md:col-span-2 flex space-x-3">
                    <Button type="submit">
                      {editingUser ? 'Update User' : 'Create User'}
                    </Button>
                    <Button type="button" variant="outline" onClick={resetForm}>
                      Cancel
                    </Button>
                  </div>
                </form>
              </div>
            )}

            {/* Users Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">System Users ({filteredUsers.length})</h3>
              </div>
              
              {loading ? (
                <div className="p-6 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="mt-2 text-gray-500">Loading users...</p>
                </div>
              ) : filteredUsers.length === 0 ? (
                <div className="p-6 text-center">
                  <UsersIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No users found</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          User
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Role
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Contact
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Created
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredUsers.map((user) => (
                        <tr key={user.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="text-sm font-medium text-gray-900">{user.full_name}</div>
                              <div className="text-sm text-gray-500">{user.email}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getRoleColor(user.role)}`}>
                              {user.role.replace('_', ' ')}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              {user.phone && (
                                <div className="text-sm text-gray-900">{user.phone}</div>
                              )}
                              {user.address && (
                                <div className="text-sm text-gray-500 truncate max-w-xs">{user.address}</div>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <button
                              onClick={() => handleToggleStatus(user.id, user.is_active)}
                              className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full cursor-pointer hover:opacity-80 ${
                                user.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                              }`}
                              disabled={user.id === profile?.id}
                            >
                              {user.is_active ? 'Active' : 'Inactive'}
                            </button>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(user.created_at).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex justify-end space-x-2">
                              {isAdmin() && (
                                <>
                                  <button
                                    onClick={() => handleEdit(user)}
                                    className="text-blue-600 hover:text-blue-900"
                                    title="Edit user"
                                  >
                                    <PencilIcon className="h-4 w-4" />
                                  </button>
                                  {user.id !== profile?.id && (
                                    <button
                                      onClick={() => handleDelete(user.id)}
                                      className="text-red-600 hover:text-red-900"
                                      title="Delete user"
                                    >
                                      <TrashIcon className="h-4 w-4" />
                                    </button>
                                  )}
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        ) : (
          /* Roles & Permissions Tab */
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">System Roles & Permissions</h3>
              <p className="text-gray-600 mb-6">
                The system uses role-based access control to manage user permissions. Each role has specific capabilities and access levels.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {rolePermissions.map((roleInfo) => (
                  <div key={roleInfo.role} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-lg font-medium text-gray-900 capitalize">
                        {roleInfo.role.replace('_', ' ')}
                      </h4>
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getRoleColor(roleInfo.role)}`}>
                        {users.filter(u => u.role === roleInfo.role).length} users
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-4">{roleInfo.description}</p>
                    <div>
                      <h5 className="text-sm font-medium text-gray-900 mb-2">Permissions:</h5>
                      <ul className="space-y-1">
                        {roleInfo.permissions.map((permission, index) => (
                          <li key={index} className="flex items-center text-sm text-gray-600">
                            <ShieldCheckIcon className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                            {permission}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}