'use client'

import { useEffect, useState } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Button } from '@/components/ui/Button'
import { supabase } from '@/lib/supabase'
import { formatCurrency } from '@/lib/utils'
import {
  ShoppingCartIcon,
  ClipboardDocumentListIcon,
  CubeIcon,
  UsersIcon,
} from '@heroicons/react/24/outline'

export default function DashboardPage() {
  const [loading, setLoading] = useState(false)

  const handleRefresh = () => {
    setLoading(true)
    setTimeout(() => setLoading(false), 1000)
  }

  return (
    <DashboardLayout
      title="Dashboard"
      subtitle="Welcome to your Sales & Distribution System"
      actions={
        <Button onClick={handleRefresh} disabled={loading}>
          {loading ? 'Refreshing...' : 'Refresh'}
        </Button>
      }
    >
      <div className="space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 p-3 rounded-md bg-blue-500">
                <ShoppingCartIcon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4 flex-1">
                <p className="text-sm font-medium text-gray-500">Total Sales Orders</p>
                <p className="text-2xl font-semibold text-gray-900">0</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 p-3 rounded-md bg-green-500">
                <ClipboardDocumentListIcon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4 flex-1">
                <p className="text-sm font-medium text-gray-500">Total Purchase Orders</p>
                <p className="text-2xl font-semibold text-gray-900">0</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 p-3 rounded-md bg-purple-500">
                <CubeIcon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4 flex-1">
                <p className="text-sm font-medium text-gray-500">Total Products</p>
                <p className="text-2xl font-semibold text-gray-900">0</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button variant="outline" className="justify-start">
              <ShoppingCartIcon className="h-5 w-5 mr-2" />
              New Sales Order
            </Button>
            <Button variant="outline" className="justify-start">
              <ClipboardDocumentListIcon className="h-5 w-5 mr-2" />
              New Purchase Order
            </Button>
            <Button variant="outline" className="justify-start">
              <CubeIcon className="h-5 w-5 mr-2" />
              Add Product
            </Button>
            <Button variant="outline" className="justify-start">
              <UsersIcon className="h-5 w-5 mr-2" />
              Add Customer
            </Button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}