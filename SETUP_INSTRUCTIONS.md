# Sales & Distribution System - Setup Instructions

## Current Status

The application is currently running in **development mode** with mock authentication. You can sign up and sign in with any email and password combination to test the application.

## Mock Authentication (Current Setup)

- **Sign Up**: Use any email and password to create a mock account
- **Sign In**: Use any email and password to log in
- **Default Role**: New signups get 'operator' role, first login gets 'admin' role
- **No Database Required**: All authentication is mocked for development

## Setting Up Real Supabase Authentication

To connect to a real Supabase database:

### 1. Create Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Wait for the project to be ready

### 2. Configure Database
1. Go to SQL Editor in your Supabase dashboard
2. Copy and paste the contents of `supabase/migrations/001_initial_schema.sql`
3. Run the SQL to create all tables and functions

### 3. Configure Authentication
1. Go to Authentication > Settings in Supabase dashboard
2. **Disable** "Enable email confirmations" (as requested)
3. Configure any additional auth providers if needed

### 4. Update Environment Variables
1. Copy your project URL and anon key from Supabase dashboard
2. Update `.env.local` file:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_actual_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_actual_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   ```

### 5. Restart Development Server
```bash
npm run dev
```

## Features Available

✅ **Completed:**
- User Authentication (Login/Signup)
- Responsive Dashboard Layout
- Sidebar Navigation
- Role-based Access Control
- Database Schema Ready

🚧 **In Development:**
- Product & Inventory Management
- Purchase Orders
- Sales Orders
- Stock Management
- User Management
- Routes Management
- Reports System

## Test Accounts (Mock Mode)

You can use any credentials, but here are some examples:
- **Admin**: admin@test.com / password123
- **Sales Rep**: sales@test.com / password123
- **Operator**: operator@test.com / password123

## Troubleshooting

If you encounter any issues:
1. Make sure the development server is running (`npm run dev`)
2. Check the browser console for any errors
3. Verify environment variables are set correctly
4. Restart the development server after making changes