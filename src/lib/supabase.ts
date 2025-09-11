import { createClient } from '@supabase/supabase-js'
import { createBrowserClient } from '@supabase/ssr'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

// Client-side Supabase client
export const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey)

// Server-side Supabase client (for API routes)
export const createServerClient = () => {
  return createClient(supabaseUrl, supabaseAnonKey)
}

// Database types
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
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
        Insert: {
          id: string
          email: string
          full_name: string
          role?: 'admin' | 'recovery_officer' | 'kpo' | 'manager' | 'order_booker' | 'deliveryman'
          phone?: string | null
          address?: string | null
          is_active?: boolean
        }
        Update: {
          email?: string
          full_name?: string
          role?: 'admin' | 'recovery_officer' | 'kpo' | 'manager' | 'order_booker' | 'deliveryman'
          phone?: string | null
          address?: string | null
          is_active?: boolean
        }
      }
      routes: {
        Row: {
          id: string
          name: string
          description: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          name: string
          description?: string | null
          is_active?: boolean
        }
        Update: {
          name?: string
          description?: string | null
          is_active?: boolean
        }
      }
      suppliers: {
        Row: {
          id: string
          name: string
          contact_person: string | null
          email: string | null
          phone: string | null
          address: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          name: string
          contact_person?: string | null
          email?: string | null
          phone?: string | null
          address?: string | null
          is_active?: boolean
        }
        Update: {
          name?: string
          contact_person?: string | null
          email?: string | null
          phone?: string | null
          address?: string | null
          is_active?: boolean
        }
      }
      customers: {
        Row: {
          id: string
          name: string
          email: string | null
          phone: string | null
          address: string | null
          route_id: string | null
          credit_limit: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          name: string
          email?: string | null
          phone?: string | null
          address?: string | null
          route_id?: string | null
          credit_limit?: number
          is_active?: boolean
        }
        Update: {
          name?: string
          email?: string | null
          phone?: string | null
          address?: string | null
          route_id?: string | null
          credit_limit?: number
          is_active?: boolean
        }
      }
      products: {
        Row: {
          id: string
          name: string
          description: string | null
          sku: string
          category: string | null
          unit_price: number
          cost_price: number
          unit_of_measure: string
          reorder_level: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          name: string
          description?: string | null
          sku: string
          category?: string | null
          unit_price?: number
          cost_price?: number
          unit_of_measure?: string
          reorder_level?: number
          is_active?: boolean
        }
        Update: {
          name?: string
          description?: string | null
          sku?: string
          category?: string | null
          unit_price?: number
          cost_price?: number
          unit_of_measure?: string
          reorder_level?: number
          is_active?: boolean
        }
      }
      stock: {
        Row: {
          id: string
          product_id: string
          quantity_on_hand: number
          reserved_quantity: number
          last_updated: string
        }
        Insert: {
          product_id: string
          quantity_on_hand?: number
          reserved_quantity?: number
        }
        Update: {
          quantity_on_hand?: number
          reserved_quantity?: number
        }
      }
      purchase_orders: {
        Row: {
          id: string
          po_number: string
          supplier_id: string | null
          status: 'draft' | 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled'
          order_date: string
          expected_delivery_date: string | null
          total_amount: number
          notes: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          po_number: string
          supplier_id?: string | null
          status?: 'draft' | 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled'
          order_date?: string
          expected_delivery_date?: string | null
          total_amount?: number
          notes?: string | null
          created_by?: string | null
        }
        Update: {
          supplier_id?: string | null
          status?: 'draft' | 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled'
          order_date?: string
          expected_delivery_date?: string | null
          total_amount?: number
          notes?: string | null
        }
      }
      sales_orders: {
        Row: {
          id: string
          so_number: string
          customer_id: string | null
          status: 'draft' | 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled'
          order_date: string
          delivery_date: string | null
          route_id: string | null
          subtotal: number
          tax_amount: number
          total_amount: number
          payment_status: 'pending' | 'partial' | 'paid' | 'overdue'
          notes: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          so_number: string
          customer_id?: string | null
          status?: 'draft' | 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled'
          order_date?: string
          delivery_date?: string | null
          route_id?: string | null
          subtotal?: number
          tax_amount?: number
          total_amount?: number
          payment_status?: 'pending' | 'partial' | 'paid' | 'overdue'
          notes?: string | null
          created_by?: string | null
        }
        Update: {
          customer_id?: string | null
          status?: 'draft' | 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled'
          order_date?: string
          delivery_date?: string | null
          route_id?: string | null
          subtotal?: number
          tax_amount?: number
          total_amount?: number
          payment_status?: 'pending' | 'partial' | 'paid' | 'overdue'
          notes?: string | null
        }
      }
    }
  }
}