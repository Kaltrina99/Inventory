# Aurelia Bridal Inventory

Aurelia Bridal is a boutique operations app for managing dress inventory, brands and collections, customer records, sales, and wholesale relationships. The interface supports English and Albanian. Data is stored in the browser and a local JSON backup by default, with optional Microsoft SQL Server synchronization.

## Requirements

- Node.js 20 or later
- npm
- Microsoft SQL Server only if you want to enable database synchronization

## Run locally

```powershell
npm install
npm run dev
```

Open the local address printed by the server (port 3000 by default). For a production build:

```powershell
npm run lint
npm run build
npm start
```

The development server serves the Vite app and API together. The production server serves the built app and API from the same process.

## Data and database setup

The app uses browser local storage and `local_sandbox_db.json` when SQL Server is disabled. The database settings screen can configure and test a Microsoft SQL Server connection and create the required tables. The server stores its connection settings in `applet_db_config.json`; treat this file as sensitive because it contains database credentials. Do not commit credentials, customer records, or production database exports.

SQL synchronization replaces the database's Dresses, Clients, and Sales records with the current app data. Back up your database before enabling sync or using it with production records.

## Authentication and deployment

The current sign-in screen uses built-in demo credentials and browser-side state; it is not real authentication or authorization. API routes do not enforce user access control. Use this app only with non-sensitive local/demo data until server-side authentication, authorization, and deployment security controls are implemented.
