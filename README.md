# Sales & Distribution System

A web application scaffold for distributor operations, built with Next.js, React and TypeScript.

## What is in the project

The source tree includes routes/modules for:

- Dashboard, customers, suppliers and user management
- Inventory, stock, product-wise sales and data management
- Sales orders, purchase orders and route management
- Customer clustering, clustering reports, general reports and settings
- Supabase schema/migration assets and authentication-related components

## Current progress

The UI routes and business modules are present. The accompanying [setup guide](SETUP_INSTRUCTIONS.md) says the current development setup uses mock authentication and explains how to connect Supabase. Treat the database as unconfigured until the migration and credentials are applied and verified.

## Run locally

```sh
npm install
npm run dev
```

See [SETUP_INSTRUCTIONS.md](SETUP_INSTRUCTIONS.md) for the current authentication and database setup steps.
