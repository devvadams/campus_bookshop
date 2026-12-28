# FULAFIA Campus Bookshop — Project Walkthrough

This guide explains how the **FULAFIA Campus Bookshop Inventory Management System** works, how its forecasting and restocking logic operate, how user roles behave, and how to test every core workflow.

---

## 1. Overview & Data Localization

The application is built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Recharts**, and **Lucide React**.

- **Source dataset:** `dataset/Bookstore_Sales_Nigeria.xlsx` (extracted to `src/data/bookstore-sales.json`)
  - **700** historical sales transactions (2020–2024)
  - **652** unique book titles
  - **60** publishers (`Publisher_001`–`Publisher_060`)
  - **8** genres: Mystery, Self-Help, Sci-Fi, Non-Fiction, Children, Fantasy, History, Fiction
  - **4** formats: Paperback, Hardcover, eBook, Audiobook
- **Currency (Nigerian Naira — ₦ / NGN):**
  - Original prices in the Excel file are small USD-scale values (`$5.00 – $44.89`).
  - All monetary values are converted at load time using **`USD_TO_NGN = 1500`** (`src/lib/utils.ts`), yielding realistic Nigerian campus bookshop prices (`₦7,500 – ₦67,335`, total revenue `₦110,252,100`, total profit `₦38,839,230`).
  - When importing new CSV/Excel files on `/import`, you can choose **"File is in NGN (₦)"** or **"Convert USD → NGN"**.
- **Operational fields note:** On-hand stock, safety stock, and supplier lead times are configured deterministically in `src/lib/seed-data.ts` because they are not present in the original sales spreadsheet. Geographical columns in the Excel file are simulated Nigerian localisations.

---

## 2. Forecasting Models (`/forecasting`)

Forecasting lives in `src/lib/forecasting.ts`. Sales records are grouped into continuous **Monday-anchored weekly buckets** (zero-filling weeks with no transactions) and split **strictly chronologically** into training and held-out test sets to avoid data leakage.

| Model | Formula | Behaviour |
|---|---|---|
| **Simple Moving Average (SMA)** | `SMA = Σ(Dᵢ) / 4` | Equal weight on the last 4 weeks; smooths noisy demand. |
| **Weighted Moving Average (WMA)** | `WMA = Σ(wᵢ · Dᵢ) / Σwᵢ`, `w = [1, 2, 3, 4]` | Weights recent weeks more heavily to track short-term shifts. |
| **Linear Regression (OLS)** | `D̂ = β₀ + β₁t` | Fits a straight trend line over week index `t` on training data. |

### Evaluation Metrics
- **MAE** — Mean Absolute Error (average miss in book units; lower is better).
- **MSE** — Mean Squared Error (penalises larger misses; lower is better).
- **RMSE** — Root Mean Squared Error (primary criterion used to pick the **Best Model**; lower is better).
- **R²** — Coefficient of Determination (closer to `1.0` indicates better variance fit; omitted when variance is zero).

### Sparse Data Handling
Most individual titles in the 700-row dataset only appear 1–3 times. Books with fewer than 4 active weekly observations are flagged with an **Insufficient History** notice so metrics are not misrepresented. Switch to **Store-Wide** or a **Genre** aggregate for statistically meaningful comparisons.

---

## 3. Predictive Restocking (`/restocking`)

Each book whose stock falls below its **Reorder Point (ROP)** generates a replenishment recommendation:

```text
ROP                = ceil(Average Daily Demand × Lead Time in Days) + Safety Stock
Inventory Position = On-hand Stock + Outstanding Orders − Backorders
Suggested Qty      = max(0, Forecast Demand (4W) + Safety Stock − Inventory Position)
```

Each row shows a concise explanation such as `Stock 12 < ROP 25 (7d lead)`. Approving a recommendation immediately creates an open **Purchase Order** under `/suppliers`. Marking that PO received automatically updates shelf stock and writes an entry to the `/inventory` ledger.

---

## 4. Working Role-Based Access Control (RBAC)

Role permissions live in `src/lib/rbac.ts` and are enforced across both navigation/UI controls and state mutation actions in `src/context/BookshopContext.tsx`.

| Capability | System Admin | Bookshop Manager | Inventory Officer | Sales Officer |
|---|:---:|:---:|:---:|:---:|
| Dashboard & Reports | Yes | Yes | Yes | Yes |
| Browse Books | Yes | Yes | Yes | Yes |
| Register New Books | Yes | Yes | Yes | — |
| Inventory & Stock Adjustments | Yes | Yes | Yes | — |
| Point of Sale (POS) | Yes | Yes | — | Yes |
| Suppliers & Receive POs | Yes | Yes | Yes | — |
| CSV / Excel Import | Yes | Yes | Yes | — |
| Demand Forecasting (ML) | Yes | Yes | — | — |
| Restocking View | Yes | Yes | Read-only | — |
| Approve / Edit / Reject Restocks | Yes | Yes | — | — |
| Export CSV Reports | Yes | Yes | — | — |
| Team & Roles (`/users`) | Yes | — | — | — |

To test RBAC, click the **account menu** in the top-right header to quick-switch roles, or click **Sign out** to test logging in on `/login` with credentials assigned by the **System Administrator** on `/users` (where Admins can create accounts, assign/reset usernames & passwords, and suspend/activate users). Default usernames are `admin`, `manager`, `inventory`, and `sales`.

---

## 5. CSV / Excel Import Schema (`/import`)

Required columns (validated automatically on upload):

`OrderID`, `OrderDate`, `PublisherID`, `BookTitle`, `Author`, `Genre`, `Format`, `Quantity`, `UnitPrice`, `Sales`, `Cost`, `Profit`

Optional location columns: `Country`, `State`, `City`, `Region`.

The uploader checks for missing headers, invalid dates/numbers, and duplicate `OrderID`s (both within the file and against existing records), previews the first 5 rows with per-row status badges, and includes a downloadable template plus a one-click sample CSV.

---

## 6. Pages & Routes

| Route | Purpose |
|---|---|
| `/` | Executive Overview (KPIs, weekly/monthly NGN sales chart, best sellers, forecast benchmark, recent sales) |
| `/books` | Searchable, filterable book catalog with Add Book, Details modal, CSV export, and Import modal |
| `/inventory` | Low-stock watchlist, stock movement audit ledger, and receipt/adjustment modal |
| `/pos` | Interactive Point of Sale cart with stock validation and instant deduction |
| `/suppliers` | Publisher directory (60 suppliers) and Purchase Order receiving workflow |
| `/import` | Dedicated CSV/Excel upload workspace and import history audit log |
| `/forecasting` | Multi-line forecast comparison (SMA, WMA, Linear Regression) & error metrics table |
| `/restocking` | ROP recommendations with approve, edit quantity, and reject actions |
| `/reports` | Revenue/profit by genre, format mix chart, printable report, CSV export, and data coverage |
| `/users` | Staff account management & permission matrix (System Administrator only) |
| `/guide` | In-app walkthrough page |

---

## 7. Backend Integration Path

This frontend currently runs with an in-memory React context seeded from `src/data/bookstore-sales.json` so it runs cleanly out of the box with zero database setup. When connecting to the Django REST Framework backend described in `Campus_Bookshop_Inventory_PRD.md`, replace the callbacks in `src/context/BookshopContext.tsx` with `fetch` calls to `/api/books/`, `/api/sales/`, `/api/stock-movements/`, `/api/imports/`, `/api/forecasts/`, `/api/restocking/`, and `/api/purchases/`.
