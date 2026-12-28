import type { UserRole } from "./types";

export type Permission =
  | "view_dashboard"
  | "view_books"
  | "manage_books"
  | "view_inventory"
  | "adjust_stock"
  | "use_pos"
  | "view_suppliers"
  | "receive_po"
  | "import_data"
  | "view_forecasting"
  | "run_forecast"
  | "view_restocking"
  | "approve_restock"
  | "view_reports"
  | "export_reports"
  | "manage_users";

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  "System Administrator": [
    "view_dashboard",
    "view_books",
    "manage_books",
    "view_inventory",
    "adjust_stock",
    "use_pos",
    "view_suppliers",
    "receive_po",
    "import_data",
    "view_forecasting",
    "run_forecast",
    "view_restocking",
    "approve_restock",
    "view_reports",
    "export_reports",
    "manage_users",
  ],
  "Bookshop Manager": [
    "view_dashboard",
    "view_books",
    "manage_books",
    "view_inventory",
    "adjust_stock",
    "use_pos",
    "view_suppliers",
    "receive_po",
    "import_data",
    "view_forecasting",
    "run_forecast",
    "view_restocking",
    "approve_restock",
    "view_reports",
    "export_reports",
  ],
  "Inventory Officer": [
    "view_dashboard",
    "view_books",
    "manage_books",
    "view_inventory",
    "adjust_stock",
    "view_suppliers",
    "receive_po",
    "import_data",
    "view_restocking",
    "view_reports",
  ],
  "Sales Officer": [
    "view_dashboard",
    "view_books",
    "use_pos",
    "view_reports",
  ],
};

export const ROLE_SUMMARY: Record<
  UserRole,
  { short: string; description: string; badgeClass: string; defaultHome: string }
> = {
  "System Administrator": {
    short: "Admin",
    description: "Full access including staff accounts and role management.",
    badgeClass: "border-slate-300 bg-slate-100 text-slate-800",
    defaultHome: "/",
  },
  "Bookshop Manager": {
    short: "Manager",
    description: "Oversees stock, suppliers, forecasts, approvals, and reports.",
    badgeClass: "border-indigo-200 bg-indigo-50 text-[#4F46E5]",
    defaultHome: "/",
  },
  "Inventory Officer": {
    short: "Inventory",
    description: "Manages book catalog, stock movements, receipts, and imports.",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-700",
    defaultHome: "/inventory",
  },
  "Sales Officer": {
    short: "Sales",
    description: "Checks availability, processes sales at POS, and views reports.",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-800",
    defaultHome: "/pos",
  },
};

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

export const PERMISSION_LABELS: Array<{ key: Permission; label: string; group: string }> = [
  { key: "view_dashboard", label: "View Dashboard", group: "Overview" },
  { key: "view_books", label: "Browse Book Catalog", group: "Catalog" },
  { key: "manage_books", label: "Register New Books", group: "Catalog" },
  { key: "view_inventory", label: "View Stock Movements", group: "Inventory" },
  { key: "adjust_stock", label: "Record Receipts & Adjustments", group: "Inventory" },
  { key: "use_pos", label: "Process POS Sales", group: "Sales" },
  { key: "view_suppliers", label: "View Suppliers & POs", group: "Supply Chain" },
  { key: "receive_po", label: "Mark Purchase Orders Received", group: "Supply Chain" },
  { key: "import_data", label: "Import CSV / Excel Sales", group: "Data" },
  { key: "view_forecasting", label: "View Demand Forecasting", group: "Analytics" },
  { key: "run_forecast", label: "Run ML Forecast Comparisons", group: "Analytics" },
  { key: "view_restocking", label: "View Restock Suggestions", group: "Restocking" },
  { key: "approve_restock", label: "Approve, Edit & Reject Restocks", group: "Restocking" },
  { key: "view_reports", label: "View Reports", group: "Reports" },
  { key: "export_reports", label: "Export CSV Reports", group: "Reports" },
  { key: "manage_users", label: "Manage Staff & Roles", group: "Admin" },
];
