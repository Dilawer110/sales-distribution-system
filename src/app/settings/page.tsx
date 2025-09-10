'use client'

import { useState, useEffect } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { supabase } from '@/lib/supabase'
import { useAuth, useRole } from '@/contexts/AuthContext'
import {
  CogIcon,
  BuildingOfficeIcon,
  BellIcon,
  ShieldCheckIcon,
  CurrencyDollarIcon,
  GlobeAltIcon,
  UserCircleIcon,
  KeyIcon,
} from '@heroicons/react/24/outline'

interface CompanySettings {
  company_name: string
  company_address: string
  company_phone: string
  company_email: string
  tax_number: string
  currency: string
  timezone: string
}

interface SystemSettings {
  default_tax_rate: number
  low_stock_threshold: number
  auto_reorder: boolean
  email_notifications: boolean
  sms_notifications: boolean
  backup_frequency: string
}

interface UserPreferences {
  theme: 'light' | 'dark' | 'system'
  language: string
  date_format: string
  number_format: string
  items_per_page: number
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<'company' | 'system' | 'preferences' | 'security'>('company')
  const [loading, setLoading] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')
  
  const { profile } = useAuth()
  const { isAdmin } = useRole()
  
  const [companySettings, setCompanySettings] = useState<CompanySettings>({
    company_name: 'Agile Distribution Co.',
    company_address: '123 Business Street, Lahore, Pakistan',
    company_phone: '+92-42-1234567',
    company_email: 'info@agiledistro.com',
    tax_number: 'TAX-123456789',
    currency: 'PKR',
    timezone: 'Asia/Karachi',
  })
  
  const [systemSettings, setSystemSettings] = useState<SystemSettings>({
    default_tax_rate: 16,
    low_stock_threshold: 10,
    auto_reorder: false,
    email_notifications: true,
    sms_notifications: false,
    backup_frequency: 'daily',
  })
  
  const [userPreferences, setUserPreferences] = useState<UserPreferences>({
    theme: 'light',
    language: 'en',
    date_format: 'DD/MM/YYYY',
    number_format: 'en-PK',
    items_per_page: 25,
  })

  useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = async () => {
    try {
      setLoading(true)
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
      if (supabaseUrl.includes('placeholder')) {
        // Mock settings already set in state
        setLoading(false)
        return
      }

      // Load settings from database
      const { data: settings, error } = await supabase
        .from('settings')
        .select('*')
        .single()

      if (error && error.code !== 'PGRST116') {
        console.error('Error loading settings:', error)
      } else if (settings) {
        // Parse and set settings
        if (settings.company_settings) {
          setCompanySettings(settings.company_settings)
        }
        if (settings.system_settings) {
          setSystemSettings(settings.system_settings)
        }
        if (settings.user_preferences) {
          setUserPreferences(settings.user_preferences)
        }
      }
    } catch (error) {
      console.error('Error loading settings:', error)
    } finally {
      setLoading(false)
    }
  }

  const saveSettings = async (settingsType: string) => {
    try {
      setLoading(true)
      setSaveMessage('')
      
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
      if (supabaseUrl.includes('placeholder')) {
        // Mock save for development
        setSaveMessage('Settings saved successfully!')
        setTimeout(() => setSaveMessage(''), 3000)
        setLoading(false)
        return
      }

      let updateData = {}
      switch (settingsType) {
        case 'company':
          updateData = { company_settings: companySettings }
          break
        case 'system':
          updateData = { system_settings: systemSettings }
          break
        case 'preferences':
          updateData = { user_preferences: userPreferences }
          break
      }

      const { error } = await supabase
        .from('settings')
        .upsert(updateData)

      if (error) {
        console.error('Error saving settings:', error)
        setSaveMessage('Error saving settings')
      } else {
        setSaveMessage('Settings saved successfully!')
      }
      
      setTimeout(() => setSaveMessage(''), 3000)
    } catch (error) {
      console.error('Error saving settings:', error)
      setSaveMessage('Error saving settings')
      setTimeout(() => setSaveMessage(''), 3000)
    } finally {
      setLoading(false)
    }
  }

  const resetToDefaults = (settingsType: string) => {
    if (!confirm('Are you sure you want to reset to default settings? This action cannot be undone.')) {
      return
    }

    switch (settingsType) {
      case 'company':
        setCompanySettings({
          company_name: '',
          company_address: '',
          company_phone: '',
          company_email: '',
          tax_number: '',
          currency: 'PKR',
          timezone: 'Asia/Karachi',
        })
        break
      case 'system':
        setSystemSettings({
          default_tax_rate: 16,
          low_stock_threshold: 10,
          auto_reorder: false,
          email_notifications: true,
          sms_notifications: false,
          backup_frequency: 'daily',
        })
        break
      case 'preferences':
        setUserPreferences({
          theme: 'light',
          language: 'en',
          date_format: 'DD/MM/YYYY',
          number_format: 'en-PK',
          items_per_page: 25,
        })
        break
    }
  }

  const tabs = [
    { id: 'company', name: 'Company', icon: BuildingOfficeIcon, adminOnly: false },
    { id: 'system', name: 'System', icon: CogIcon, adminOnly: true },
    { id: 'preferences', name: 'Preferences', icon: UserCircleIcon, adminOnly: false },
    { id: 'security', name: 'Security', icon: ShieldCheckIcon, adminOnly: true },
  ]

  const filteredTabs = tabs.filter(tab => !tab.adminOnly || isAdmin())

  return (
    <DashboardLayout
      title="Settings"
      subtitle="Configure system settings and preferences"
    >
      <div className="space-y-6">
        {/* Save Message */}
        {saveMessage && (
          <div className={`p-4 rounded-md ${
            saveMessage.includes('Error') ? 'bg-red-50 text-red-800' : 'bg-green-50 text-green-800'
          }`}>
            {saveMessage}
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8 px-6" aria-label="Tabs">
              {filteredTabs.map((tab) => {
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
            {/* Company Settings */}
            {activeTab === 'company' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-medium text-gray-900">Company Information</h3>
                  <div className="flex space-x-3">
                    <Button
                      variant="outline"
                      onClick={() => resetToDefaults('company')}
                      disabled={loading}
                    >
                      Reset to Defaults
                    </Button>
                    <Button
                      onClick={() => saveSettings('company')}
                      disabled={loading}
                    >
                      {loading ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input
                    label="Company Name"
                    value={companySettings.company_name}
                    onChange={(e) => setCompanySettings({ ...companySettings, company_name: e.target.value })}
                    placeholder="Enter company name"
                  />
                  <Input
                    label="Tax Number"
                    value={companySettings.tax_number}
                    onChange={(e) => setCompanySettings({ ...companySettings, tax_number: e.target.value })}
                    placeholder="Enter tax registration number"
                  />
                  <Input
                    label="Phone Number"
                    value={companySettings.company_phone}
                    onChange={(e) => setCompanySettings({ ...companySettings, company_phone: e.target.value })}
                    placeholder="Enter company phone"
                  />
                  <Input
                    label="Email Address"
                    type="email"
                    value={companySettings.company_email}
                    onChange={(e) => setCompanySettings({ ...companySettings, company_email: e.target.value })}
                    placeholder="Enter company email"
                  />
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Currency
                    </label>
                    <select
                      value={companySettings.currency}
                      onChange={(e) => setCompanySettings({ ...companySettings, currency: e.target.value })}
                      className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="PKR">Pakistani Rupee (PKR)</option>
                      <option value="USD">US Dollar (USD)</option>
                      <option value="EUR">Euro (EUR)</option>
                      <option value="GBP">British Pound (GBP)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Timezone
                    </label>
                    <select
                      value={companySettings.timezone}
                      onChange={(e) => setCompanySettings({ ...companySettings, timezone: e.target.value })}
                      className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="Asia/Karachi">Asia/Karachi (PKT)</option>
                      <option value="UTC">UTC</option>
                      <option value="America/New_York">America/New_York (EST)</option>
                      <option value="Europe/London">Europe/London (GMT)</option>
                    </select>
                  </div>
                </div>
                
                <div className="md:col-span-2">
                  <Input
                    label="Company Address"
                    value={companySettings.company_address}
                    onChange={(e) => setCompanySettings({ ...companySettings, company_address: e.target.value })}
                    placeholder="Enter complete company address"
                  />
                </div>
              </div>
            )}

            {/* System Settings */}
            {activeTab === 'system' && isAdmin() && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-medium text-gray-900">System Configuration</h3>
                  <div className="flex space-x-3">
                    <Button
                      variant="outline"
                      onClick={() => resetToDefaults('system')}
                      disabled={loading}
                    >
                      Reset to Defaults
                    </Button>
                    <Button
                      onClick={() => saveSettings('system')}
                      disabled={loading}
                    >
                      {loading ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input
                    label="Default Tax Rate (%)"
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={systemSettings.default_tax_rate}
                    onChange={(e) => setSystemSettings({ ...systemSettings, default_tax_rate: parseFloat(e.target.value) || 0 })}
                  />
                  <Input
                    label="Low Stock Threshold"
                    type="number"
                    min="0"
                    value={systemSettings.low_stock_threshold}
                    onChange={(e) => setSystemSettings({ ...systemSettings, low_stock_threshold: parseInt(e.target.value) || 0 })}
                  />
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Backup Frequency
                    </label>
                    <select
                      value={systemSettings.backup_frequency}
                      onChange={(e) => setSystemSettings({ ...systemSettings, backup_frequency: e.target.value })}
                      className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="hourly">Hourly</option>
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                    </select>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <h4 className="text-md font-medium text-gray-900">Automation Settings</h4>
                  <div className="space-y-3">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={systemSettings.auto_reorder}
                        onChange={(e) => setSystemSettings({ ...systemSettings, auto_reorder: e.target.checked })}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">Enable automatic reordering when stock is low</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={systemSettings.email_notifications}
                        onChange={(e) => setSystemSettings({ ...systemSettings, email_notifications: e.target.checked })}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">Send email notifications</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={systemSettings.sms_notifications}
                        onChange={(e) => setSystemSettings({ ...systemSettings, sms_notifications: e.target.checked })}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">Send SMS notifications</span>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* User Preferences */}
            {activeTab === 'preferences' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-medium text-gray-900">User Preferences</h3>
                  <div className="flex space-x-3">
                    <Button
                      variant="outline"
                      onClick={() => resetToDefaults('preferences')}
                      disabled={loading}
                    >
                      Reset to Defaults
                    </Button>
                    <Button
                      onClick={() => saveSettings('preferences')}
                      disabled={loading}
                    >
                      {loading ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Theme
                    </label>
                    <select
                      value={userPreferences.theme}
                      onChange={(e) => setUserPreferences({ ...userPreferences, theme: e.target.value as any })}
                      className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="light">Light</option>
                      <option value="dark">Dark</option>
                      <option value="system">System</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Language
                    </label>
                    <select
                      value={userPreferences.language}
                      onChange={(e) => setUserPreferences({ ...userPreferences, language: e.target.value })}
                      className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="en">English</option>
                      <option value="ur">Urdu</option>
                      <option value="ar">Arabic</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Date Format
                    </label>
                    <select
                      value={userPreferences.date_format}
                      onChange={(e) => setUserPreferences({ ...userPreferences, date_format: e.target.value })}
                      className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                      <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                      <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Number Format
                    </label>
                    <select
                      value={userPreferences.number_format}
                      onChange={(e) => setUserPreferences({ ...userPreferences, number_format: e.target.value })}
                      className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="en-PK">Pakistani (1,234.56)</option>
                      <option value="en-US">US (1,234.56)</option>
                      <option value="de-DE">German (1.234,56)</option>
                    </select>
                  </div>
                  <Input
                    label="Items Per Page"
                    type="number"
                    min="10"
                    max="100"
                    value={userPreferences.items_per_page}
                    onChange={(e) => setUserPreferences({ ...userPreferences, items_per_page: parseInt(e.target.value) || 25 })}
                  />
                </div>
              </div>
            )}

            {/* Security Settings */}
            {activeTab === 'security' && isAdmin() && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-medium text-gray-900">Security Configuration</h3>
                </div>
                
                <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
                  <div className="flex">
                    <ShieldCheckIcon className="h-5 w-5 text-yellow-400" />
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-yellow-800">
                        Security Settings
                      </h3>
                      <div className="mt-2 text-sm text-yellow-700">
                        <p>Security settings are managed through your authentication provider and system configuration.</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center mb-3">
                      <KeyIcon className="h-5 w-5 text-gray-400 mr-2" />
                      <h4 className="text-md font-medium text-gray-900">Password Policy</h4>
                    </div>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• Minimum 8 characters</li>
                      <li>• At least one uppercase letter</li>
                      <li>• At least one number</li>
                      <li>• Special characters recommended</li>
                    </ul>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center mb-3">
                      <BellIcon className="h-5 w-5 text-gray-400 mr-2" />
                      <h4 className="text-md font-medium text-gray-900">Security Alerts</h4>
                    </div>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• Failed login attempts</li>
                      <li>• Unusual access patterns</li>
                      <li>• Data export activities</li>
                      <li>• System configuration changes</li>
                    </ul>
                  </div>
                </div>
                
                <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                  <div className="flex">
                    <GlobeAltIcon className="h-5 w-5 text-blue-400" />
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-blue-800">
                        Data Protection
                      </h3>
                      <div className="mt-2 text-sm text-blue-700">
                        <p>All data is encrypted in transit and at rest. Regular security audits are performed to ensure compliance with industry standards.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}