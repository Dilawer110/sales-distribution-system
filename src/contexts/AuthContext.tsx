'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { User, Session } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import { Database } from '@/lib/supabase'

type Profile = Database['public']['Tables']['profiles']['Row']

interface AuthContextType {
  user: User | null
  profile: Profile | null
  session: Session | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<{ error: any }>
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: any }>
  signOut: () => Promise<void>
  updateProfile: (updates: Partial<Profile>) => Promise<{ error: any }>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check if using placeholder Supabase URL (development mode)
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
    if (supabaseUrl.includes('placeholder')) {
      // No existing session in mock mode, just set loading to false
      setLoading(false)
      return
    }
    
    // Get initial session (real Supabase)
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      if (session?.user) {
        fetchProfile(session.user.id)
      } else {
        setLoading(false)
      }
    })

    // Listen for auth changes (only for real Supabase)
    if (!supabaseUrl.includes('placeholder')) {
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange(async (event, session) => {
        setSession(session)
        setUser(session?.user ?? null)
        
        if (session?.user) {
          await fetchProfile(session.user.id)
        } else {
          setProfile(null)
          setLoading(false)
        }
      })

      return () => subscription.unsubscribe()
    }
  }, [])

  const fetchProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) {
        console.error('Error fetching profile:', error)
      } else {
        setProfile(data)
      }
    } catch (error) {
      console.error('Error fetching profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const signIn = async (email: string, password: string) => {
    setLoading(true)
    
    // Check if using placeholder Supabase URL (development mode)
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
    if (supabaseUrl.includes('placeholder')) {
      // Mock authentication for development
      setTimeout(() => {
        const mockUser = {
          id: 'mock-user-id',
          email: email,
          user_metadata: { full_name: 'Demo User' },
          app_metadata: {},
          aud: 'authenticated',
          created_at: new Date().toISOString(),
        } as User
        
        const mockSession = {
          access_token: 'mock-access-token',
          refresh_token: 'mock-refresh-token',
          expires_in: 3600,
          token_type: 'bearer',
          user: mockUser,
        } as Session
        
        setUser(mockUser)
        setSession(mockSession)
        
        // Set mock profile
        const mockProfile = {
          id: 'mock-user-id',
          email: email,
          full_name: 'Demo User',
          role: 'admin' as const,
          phone: '+92-300-1234567',
          address: '123 Demo Street, Lahore',
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }
        
        setProfile(mockProfile)
        setLoading(false)
      }, 500) // Simulate network delay
      
      return { error: null }
    }
    
    // Real Supabase authentication
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    setLoading(false)
    return { error }
  }

  const signUp = async (email: string, password: string, fullName: string) => {
    setLoading(true)
    
    // Check if using placeholder Supabase URL (development mode)
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
    if (supabaseUrl.includes('placeholder')) {
      // Mock authentication for development
      setTimeout(() => {
        const mockUser = {
          id: 'mock-user-id',
          email: email,
          user_metadata: { full_name: fullName },
          app_metadata: {},
          aud: 'authenticated',
          created_at: new Date().toISOString(),
        } as User
        
        const mockSession = {
          access_token: 'mock-access-token',
          refresh_token: 'mock-refresh-token',
          expires_in: 3600,
          token_type: 'bearer',
          user: mockUser,
        } as Session
        
        setUser(mockUser)
        setSession(mockSession)
        
        // Set mock profile
        const mockProfile = {
          id: 'mock-user-id',
          email: email,
          full_name: fullName,
          role: 'admin' as const,
          phone: null,
          address: null,
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }
        
        setProfile(mockProfile)
        setLoading(false)
      }, 500) // Simulate network delay
      
      return { error: null }
    }
    
    // Real Supabase authentication
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    })
    setLoading(false)
    return { error }
  }

  const signOut = async () => {
    setLoading(true)
    
    // Check if using placeholder Supabase URL (development mode)
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
    if (supabaseUrl.includes('placeholder')) {
      // Mock sign out
      setUser(null)
      setSession(null)
      setProfile(null)
      setLoading(false)
      return
    }
    
    // Real Supabase sign out
    await supabase.auth.signOut()
    setProfile(null)
    setLoading(false)
  }

  const updateProfile = async (updates: Partial<Profile>) => {
    if (!user) return { error: new Error('No user logged in') }

    const { error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id)

    if (!error && profile) {
      setProfile({ ...profile, ...updates })
    }

    return { error }
  }

  const value = {
    user,
    profile,
    session,
    loading,
    signIn,
    signUp,
    signOut,
    updateProfile,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

// Hook to check if user has specific role
export function useRole() {
  const { profile } = useAuth()
  
  const hasRole = (role: string | string[]) => {
    if (!profile) return false
    if (Array.isArray(role)) {
      return role.includes(profile.role)
    }
    return profile.role === role
  }

  const isAdmin = () => hasRole('admin')
  const isRecoveryOfficer = () => hasRole('recovery_officer')
  const isKPO = () => hasRole('kpo')
  const isManager = () => hasRole('manager')
  const isOrderBooker = () => hasRole('order_booker')
  const isDeliveryman = () => hasRole('deliveryman')

  return {
    role: profile?.role,
    hasRole,
    isAdmin,
    isRecoveryOfficer,
    isKPO,
    isManager,
    isOrderBooker,
    isDeliveryman,
  }
}