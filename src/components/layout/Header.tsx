'use client'

import { useAuth } from '@/contexts/AuthContext'
import { Bars3Icon, BellIcon } from '@heroicons/react/24/outline'
import { Button } from '@/components/ui/Button'

interface HeaderProps {
  title?: string
  subtitle?: string
  actions?: React.ReactNode
  onMenuClick: () => void
}

export function Header({ title, subtitle, actions, onMenuClick }: HeaderProps) {
  const { profile } = useAuth()

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="flex items-center justify-between h-16 px-6">
        <div className="flex items-center">
          {/* Mobile menu button */}
          <button
            type="button"
            className="lg:hidden p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 mr-3"
            onClick={onMenuClick}
          >
            <Bars3Icon className="h-6 w-6" />
          </button>

          {/* Page title */}
          <div>
            {title && (
              <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
            )}
            {subtitle && (
              <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-4">
          {/* Page actions */}
          {actions && (
            <div className="flex items-center space-x-2">
              {actions}
            </div>
          )}

          {/* Notifications */}
          <button
            type="button"
            className="p-2 text-gray-400 hover:text-gray-500 hover:bg-gray-100 rounded-md"
          >
            <BellIcon className="h-6 w-6" />
          </button>

          {/* User profile */}
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                <span className="text-white font-medium text-sm">
                  {profile?.full_name?.charAt(0) || 'U'}
                </span>
              </div>
            </div>
            <div className="ml-3 hidden sm:block">
              <p className="text-sm font-medium text-gray-900">
                {profile?.full_name || 'User'}
              </p>
              <p className="text-xs text-gray-500 capitalize">
                {profile?.role?.replace('_', ' ') || 'User'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}