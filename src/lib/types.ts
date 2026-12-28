export type Genre =
  | "Mystery"
  | "Self-Help"
  | "Sci-Fi"
  | "Non-Fiction"
  | "Children"
  | "Fantasy"
  | "History"
  | "Fiction";

export type BookFormat = "Paperback" | "Hardcover" | "eBook" | "Audiobook";

export type StockStatus = "In Stock" | "Low Stock" | "Critical" | "Out of Stock";

export type RestockStatus = "Pending" | "Approved" | "Rejected";

export type MovementType = "Sale" | "Receipt" | "Adjustment" | "Opening";

export type UserRole =
  | "Bookshop Manager"
  | "System Administrator"
  | "Inventory Officer"
  | "Sales Officer";

export interface SaleRecord {
  OrderID: string;
  OrderDate: string; // YYYY-MM-DD
  PublisherID: string;
  BookTitle: string;
  Author: string;
  Genre: Genre | string;
  Format: BookFormat | string;
  Quantity: number;
  UnitPrice: number;
  Sales: number;
  Cost: number;
  Profit: number;
  Country?: string;
  State?: string;
  City?: string;
  Region?: string;
}

export interface BookItem {
  id: string;
  isbn: string;
  title: string;
  author: string;
  publisher: string;
  genre: Genre;
  format: BookFormat;
  unitPrice: number;
  cost: number;
  availableQty: number;
  safetyStock: number;
  reorderLevel: number;
  leadTimeDays: number;
  avgDailyDemand: number;
  outstandingOrders: number;
  backorders: number;
  totalSoldUnits: number;
  totalRevenue: number;
  observationCount: number;
  lastOrderDate: string;
  dateRegistered: string;
}

export interface StockMovement {
  id: string;
  date: string;
  bookTitle: string;
  format: BookFormat;
  type: MovementType;
  quantityDelta: number;
  previousQty: number;
  newQty: number;
  reference: string;
  actor: string;
  note: string;
}

export interface RestockRecommendation {
  id: string;
  bookId: string;
  bookTitle: string;
  format: BookFormat;
  genre: Genre;
  publisher: string;
  currentStock: number;
  safetyStock: number;
  reorderPoint: number;
  forecastedDemand: number; // Over planning horizon (e.g. 4 weeks)
  avgDailyDemand: number;
  leadTimeDays: number;
  outstandingOrders: number;
  backorders: number;
  suggestedQty: number;
  unitCost: number;
  estimatedCost: number;
  status: RestockStatus;
  explanation: string;
  modelUsed: "SMA" | "WMA" | "Linear Regression";
  horizonWeeks: number;
  updatedAt: string;
}

export interface PurchaseOrder {
  id: string;
  supplierId: string;
  bookTitle: string;
  format: BookFormat;
  quantity: number;
  unitCost: number;
  totalCost: number;
  leadTimeDays: number;
  expectedDate: string;
  createdAt: string;
  status: "Ordered" | "Received";
}

export interface SupplierSummary {
  id: string;
  name: string;
  contactEmail: string;
  phone: string;
  leadTimeDays: number;
  booksCount: number;
  totalUnitsSold: number;
  totalRevenue: number;
  totalCost: number;
}

export interface WeeklyDemandPoint {
  weekStart: string; // YYYY-MM-DD (Monday)
  weekLabel: string;
  demand: number;
  orderCount: number;
}

export interface ForecastChartPoint {
  period: string;
  weekStart: string;
  actual: number | null;
  sma: number | null;
  wma: number | null;
  lr: number | null;
  split: "train" | "test" | "forecast";
}

export interface ModelEvaluationMetric {
  model: "SMA" | "WMA" | "Linear Regression";
  shortName: "SMA" | "WMA" | "LR";
  description: string;
  mae: number;
  mse: number;
  rmse: number;
  r2: number | null;
  isBest: boolean;
  forecastSum: number;
  avgWeeklyForecast: number;
}

export type SuitabilityLevel = "suitable" | "limited" | "insufficient";

export interface ForecastResultPayload {
  seriesKey: string;
  seriesLabel: string;
  seriesType: "aggregate" | "genre" | "book";
  horizonWeeks: number;
  totalWeeks: number;
  activeWeeks: number;
  totalTransactions: number;
  totalUnits: number;
  trainSize: number;
  testSize: number;
  suitability: SuitabilityLevel;
  suitabilityMessage: string;
  regressionEquation: string;
  slope: number;
  intercept: number;
  bestModel: "SMA" | "WMA" | "Linear Regression";
  chartData: ForecastChartPoint[];
  metrics: ModelEvaluationMetric[];
  warnings: string[];
}

export interface ImportHistoryEntry {
  id: string;
  fileName: string;
  importedAt: string;
  totalRows: number;
  validRows: number;
  duplicateRows: number;
  rejectedRows: number;
  actor: string;
}

export interface StaffAccount {
  id: string;
  name: string;
  email: string;
  username: string;
  password: string;
  role: UserRole;
  department: string;
  active: boolean;
  lastActive: string;
}

export const ALL_GENRES: Genre[] = [
  "Mystery",
  "Self-Help",
  "Sci-Fi",
  "Non-Fiction",
  "Children",
  "Fantasy",
  "History",
  "Fiction",
];

export const ALL_FORMATS: BookFormat[] = [
  "Paperback",
  "Hardcover",
  "eBook",
  "Audiobook",
];

export const REQUIRED_IMPORT_COLUMNS = [
  "OrderID",
  "OrderDate",
  "PublisherID",
  "BookTitle",
  "Author",
  "Genre",
  "Format",
  "Quantity",
  "UnitPrice",
  "Sales",
  "Cost",
  "Profit",
] as const;

export const OPTIONAL_IMPORT_COLUMNS = [
  "Country",
  "State",
  "City",
  "Region",
] as const;
