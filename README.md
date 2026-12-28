# FULAFIA Campus Bookshop — Inventory & Predictive Restocking

A responsive inventory management, point of sale, demand forecasting, and predictive restocking web application built for the **Federal University of Lafia (FULAFIA)** campus bookshop.

Read [WALKTHROUGH.md](./WALKTHROUGH.md) (or visit `/guide` inside the running app) for a complete explanation of the forecasting models, restocking formulas, role permissions, and dataset notes.

## Key Features

- **Overview Dashboard (`/`)** — Live KPI cards, toggleable weekly/monthly sales chart in **Nigerian Naira (`₦`)**, best-selling titles, forecasting benchmark, and recent transactions.
- **Books & Catalog (`/books`)** — Searchable, paginated catalog filterable by genre (8), format (4), and stock status, with book registration, CSV export, and import modal.
- **Inventory (`/inventory`)** — Low-stock watchlist, stock receipts/adjustments, and auditable movement ledger.
- **Point of Sale (`/pos`)** — Multi-book cart with stock checks and automatic inventory deduction.
- **Suppliers & POs (`/suppliers`)** — All 60 publishers and purchase order receiving workflow.
- **CSV / Excel Import (`/import`)** — Validates required columns, filters duplicates/invalid rows, previews the first 5 rows, and supports both NGN and USD → NGN conversion.
- **Demand Forecasting (`/forecasting`)** — Compares **SMA**, **WMA**, and **Linear Regression** chronologically across MAE, MSE, RMSE, and R², with sparse-data suitability warnings.
- **Predictive Restocking (`/restocking`)** — Reorder Point (ROP), safety stock, lead time, and manager approval workflow that raises Purchase Orders.
- **Reports (`/reports`)** — Revenue/profit breakdown by genre, format mix, print view, CSV export, and data coverage summary.
- **Role-Based Access Control (`/users`)** — Live role switching (`Bookshop Manager`, `Inventory Officer`, `Sales Officer`, `System Administrator`) enforcing navigation and action permissions.

## Tech Stack

- **Next.js 15** (App Router) & **React 19**
- **TypeScript**
- **Tailwind CSS v4**
- **Recharts**
- **Lucide React**
- **SheetJS (`xlsx`)** for client-side CSV/Excel validation

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Currency & Dataset Note

Sales data is sourced from `dataset/Bookstore_Sales_Nigeria.xlsx` (**700** transactions, **652** titles, **60** publishers) and converted to **Nigerian Naira (`₦`)** at `1 USD = ₦1,500`. See [WALKTHROUGH.md](./WALKTHROUGH.md) for full details.
