import rawSalesData from "@/data/bookstore-sales.json";
import type {
  BookFormat,
  BookItem,
  Genre,
  RestockRecommendation,
  SaleRecord,
  StaffAccount,
  StockMovement,
  SupplierSummary,
} from "./types";
import { addDaysISO, hashString, toNaira } from "./utils";

/**
 * Historical sales records localized to Nigerian Naira (NGN) via USD_TO_NGN = 1,500.
 */
export const INITIAL_SALES_RECORDS: SaleRecord[] = (rawSalesData as SaleRecord[]).map(
  (r) => {
    const qty = Number(r.Quantity);
    const unitPrice = toNaira(Number(r.UnitPrice));
    const sales = toNaira(Number(r.Sales));
    const cost = toNaira(Number(r.Cost));
    const profit = sales - cost;
    return {
      ...r,
      Quantity: qty,
      UnitPrice: unitPrice,
      Sales: sales,
      Cost: cost,
      Profit: profit,
    };
  }
);

export const INITIAL_STAFF_ACCOUNTS: StaffAccount[] = [
  {
    id: "USR-001",
    name: "Amina Yusuf",
    email: "a.yusuf@fulafia.edu.ng",
    username: "manager",
    password: "Manager@2026",
    role: "Bookshop Manager",
    department: "Management",
    active: true,
    lastActive: "Online now",
  },
  {
    id: "USR-002",
    name: "Ibrahim Musa",
    email: "i.musa@fulafia.edu.ng",
    username: "inventory",
    password: "Inventory@2026",
    role: "Inventory Officer",
    department: "Stores & Logistics",
    active: true,
    lastActive: "12 mins ago",
  },
  {
    id: "USR-003",
    name: "Grace Okafor",
    email: "g.okafor@fulafia.edu.ng",
    username: "sales",
    password: "Sales@2026",
    role: "Sales Officer",
    department: "Front Desk POS",
    active: true,
    lastActive: "5 mins ago",
  },
  {
    id: "USR-004",
    name: "Daniel Adeyemi",
    email: "d.adeyemi@fulafia.edu.ng",
    username: "admin",
    password: "Admin@2026",
    role: "System Administrator",
    department: "ICT Unit",
    active: true,
    lastActive: "1 hour ago",
  },
];

function generateIsbn(title: string, idx: number): string {
  const h = hashString(`${title}-${idx}`);
  const group = String(100 + (h % 899));
  const pub = String(1000 + ((h >> 4) % 8999));
  const check = String(h % 10);
  return `978-978-${group}-${pub.slice(0, 3)}-${check}`;
}

export function buildInitialBooks(sales: SaleRecord[]): BookItem[] {
  const grouped = new Map<
    string,
    { latest: SaleRecord; units: number; revenue: number; count: number }
  >();

  for (const s of sales) {
    const existing = grouped.get(s.BookTitle);
    if (!existing) {
      grouped.set(s.BookTitle, {
        latest: s,
        units: s.Quantity,
        revenue: s.Sales,
        count: 1,
      });
    } else {
      existing.units += s.Quantity;
      existing.revenue += s.Sales;
      existing.count += 1;
      if (s.OrderDate > existing.latest.OrderDate) {
        existing.latest = s;
      }
    }
  }

  const demoStockOverrides: Record<
    string,
    { availableQty: number; safetyStock: number; leadTimeDays: number; avgDailyDemand: number }
  > = {
    Book_367: { availableQty: 12, safetyStock: 11, leadTimeDays: 7, avgDailyDemand: 2.0 },
    Book_4781: { availableQty: 4, safetyStock: 8, leadTimeDays: 10, avgDailyDemand: 1.4 },
    Book_2303: { availableQty: 9, safetyStock: 7, leadTimeDays: 7, avgDailyDemand: 1.5 },
    Book_1480: { availableQty: 6, safetyStock: 9, leadTimeDays: 14, avgDailyDemand: 1.2 },
    Book_64: { availableQty: 0, safetyStock: 6, leadTimeDays: 7, avgDailyDemand: 1.1 },
    Book_2214: { availableQty: 15, safetyStock: 10, leadTimeDays: 5, avgDailyDemand: 2.2 },
    Book_1307: { availableQty: 5, safetyStock: 6, leadTimeDays: 12, avgDailyDemand: 0.9 },
    Book_904: { availableQty: 11, safetyStock: 8, leadTimeDays: 7, avgDailyDemand: 1.8 },
    Book_1321: { availableQty: 3, safetyStock: 7, leadTimeDays: 9, avgDailyDemand: 1.0 },
    Book_3683: { availableQty: 14, safetyStock: 9, leadTimeDays: 6, avgDailyDemand: 1.9 },
    Book_2474: { availableQty: 0, safetyStock: 8, leadTimeDays: 10, avgDailyDemand: 1.3 },
    Book_4426: { availableQty: 10, safetyStock: 8, leadTimeDays: 7, avgDailyDemand: 1.6 },
    Book_1178: { availableQty: 7, safetyStock: 5, leadTimeDays: 5, avgDailyDemand: 1.2 },
    Book_3301: { availableQty: 8, safetyStock: 7, leadTimeDays: 8, avgDailyDemand: 1.1 },
  };

  const books: BookItem[] = [];
  let idx = 1;
  for (const [title, info] of grouped.entries()) {
    const h = hashString(title);
    const { latest } = info;
    const override = demoStockOverrides[title];

    const leadTimeDays = override?.leadTimeDays ?? 5 + (h % 10);
    const safetyStock = override?.safetyStock ?? 5 + (h % 8);
    const avgDailyDemand =
      override?.avgDailyDemand ??
      Math.max(0.25, Math.round((info.units / 14 + (h % 5) * 0.12) * 100) / 100);
    const reorderLevel = Math.ceil(avgDailyDemand * leadTimeDays) + safetyStock;

    let availableQty: number;
    if (override) {
      availableQty = override.availableQty;
    } else if (h % 29 === 0) {
      availableQty = 0;
    } else if (h % 17 === 0) {
      availableQty = Math.max(1, Math.floor(safetyStock * 0.6));
    } else if (h % 11 === 0) {
      availableQty = Math.max(safetyStock, reorderLevel - (2 + (h % 6)));
    } else {
      availableQty = reorderLevel + 8 + (h % 36);
    }

    const avgUnitCost = Math.round(latest.Cost / Math.max(1, latest.Quantity));

    books.push({
      id: `BK-${String(idx).padStart(4, "0")}`,
      isbn: generateIsbn(title, idx),
      title,
      author: latest.Author,
      publisher: latest.PublisherID,
      genre: latest.Genre as Genre,
      format: latest.Format as BookFormat,
      unitPrice: latest.UnitPrice,
      cost: Math.max(500, avgUnitCost),
      availableQty,
      safetyStock,
      reorderLevel,
      leadTimeDays,
      avgDailyDemand,
      outstandingOrders: 0,
      backorders: 0,
      totalSoldUnits: info.units,
      totalRevenue: Math.round(info.revenue),
      observationCount: info.count,
      lastOrderDate: latest.OrderDate,
      dateRegistered: latest.OrderDate,
    });
    idx += 1;
  }

  return books.sort((a, b) => b.totalSoldUnits - a.totalSoldUnits || a.title.localeCompare(b.title));
}

export function buildRestockRecommendations(
  books: BookItem[],
  horizonWeeks = 4
): RestockRecommendation[] {
  const models: Array<"SMA" | "WMA" | "Linear Regression"> = [
    "WMA",
    "SMA",
    "Linear Regression",
  ];

  const recs: RestockRecommendation[] = [];
  for (const book of books) {
    if (book.availableQty >= book.reorderLevel) continue;

    const h = hashString(book.title);
    const modelUsed = models[h % models.length];
    const forecastedDemand = Math.max(
      book.safetyStock + 4,
      Math.ceil(book.avgDailyDemand * horizonWeeks * 7)
    );
    const inventoryPosition = book.availableQty + book.outstandingOrders - book.backorders;
    const suggestedQty = Math.max(0, forecastedDemand + book.safetyStock - inventoryPosition);
    const estimatedCost = Math.round(suggestedQty * book.cost);

    const status =
      book.title === "Book_367" || book.title === "Book_4781"
        ? "Pending"
        : h % 13 === 0
        ? "Approved"
        : h % 19 === 0
        ? "Rejected"
        : "Pending";

    const explanation =
      book.availableQty === 0
        ? `Out of stock · ROP ${book.reorderLevel} (${book.leadTimeDays}d lead)`
        : `Stock ${book.availableQty} < ROP ${book.reorderLevel} (${book.leadTimeDays}d lead)`;

    recs.push({
      id: `REC-${book.id}`,
      bookId: book.id,
      bookTitle: book.title,
      format: book.format,
      genre: book.genre,
      publisher: book.publisher,
      currentStock: book.availableQty,
      safetyStock: book.safetyStock,
      reorderPoint: book.reorderLevel,
      forecastedDemand,
      avgDailyDemand: book.avgDailyDemand,
      leadTimeDays: book.leadTimeDays,
      outstandingOrders: book.outstandingOrders,
      backorders: book.backorders,
      suggestedQty,
      unitCost: book.cost,
      estimatedCost,
      status,
      explanation,
      modelUsed,
      horizonWeeks,
      updatedAt: "2024-12-30",
    });
  }

  return recs.sort((a, b) => a.currentStock - a.reorderPoint - (b.currentStock - b.reorderPoint));
}

export function buildInitialMovements(sales: SaleRecord[], books: BookItem[]): StockMovement[] {
  const bookMap = new Map(books.map((b) => [b.title, b]));
  const movements: StockMovement[] = [];

  sales.slice(0, 20).forEach((s, idx) => {
    const b = bookMap.get(s.BookTitle);
    const current = b?.availableQty ?? 10;
    movements.push({
      id: `MOV-S-${idx + 1}`,
      date: s.OrderDate,
      bookTitle: s.BookTitle,
      format: (s.Format as BookFormat) || "Paperback",
      type: "Sale",
      quantityDelta: -s.Quantity,
      previousQty: current + s.Quantity,
      newQty: current,
      reference: s.OrderID,
      actor: "Sales Officer",
      note: `Order · ${s.City || "Lafia"}, ${s.State || "Nasarawa"}`,
    });
  });

  const sampleReceipts = [
    { title: "Book_367", delta: 20, date: "2024-12-18", ref: "PO-2024-088", actor: "Inventory Officer", note: "Restock from Publisher_044" },
    { title: "Book_2214", delta: 30, date: "2024-12-15", ref: "PO-2024-085", actor: "Inventory Officer", note: "Semester replenishment" },
    { title: "Book_1480", delta: -2, date: "2024-12-12", ref: "ADJ-2024-019", actor: "Bookshop Manager", note: "Damaged cover write-off" },
    { title: "Book_2303", delta: 15, date: "2024-12-08", ref: "PO-2024-081", actor: "Inventory Officer", note: "Batch delivery received" },
  ];

  sampleReceipts.forEach((r, idx) => {
    const b = bookMap.get(r.title);
    const cur = b?.availableQty ?? 10;
    movements.push({
      id: `MOV-A-${idx + 1}`,
      date: r.date,
      bookTitle: r.title,
      format: b?.format ?? "Paperback",
      type: r.delta > 0 ? "Receipt" : "Adjustment",
      quantityDelta: r.delta,
      previousQty: Math.max(0, cur - r.delta),
      newQty: cur,
      reference: r.ref,
      actor: r.actor,
      note: r.note,
    });
  });

  return movements.sort((a, b) => b.date.localeCompare(a.date));
}

export function buildSuppliers(sales: SaleRecord[], books: BookItem[]): SupplierSummary[] {
  const map = new Map<string, SupplierSummary>();

  for (const s of sales) {
    const existing = map.get(s.PublisherID);
    const h = hashString(s.PublisherID);
    if (!existing) {
      map.set(s.PublisherID, {
        id: s.PublisherID,
        name: `${s.PublisherID.replace("_", " ")} Distribution`,
        contactEmail: `orders@${s.PublisherID.toLowerCase().replace("_", "")}.ng`,
        phone: `+234 80${h % 10} ${String(100 + (h % 899))} ${String(1000 + (h % 8999))}`,
        leadTimeDays: 5 + (h % 10),
        booksCount: 0,
        totalUnitsSold: s.Quantity,
        totalRevenue: s.Sales,
        totalCost: s.Cost,
      });
    } else {
      existing.totalUnitsSold += s.Quantity;
      existing.totalRevenue += s.Sales;
      existing.totalCost += s.Cost;
    }
  }

  for (const b of books) {
    const sup = map.get(b.publisher);
    if (sup) {
      sup.booksCount += 1;
    }
  }

  return Array.from(map.values())
    .map((s) => ({
      ...s,
      totalRevenue: Math.round(s.totalRevenue),
      totalCost: Math.round(s.totalCost),
    }))
    .sort((a, b) => b.totalRevenue - a.totalRevenue);
}

export function getExpectedDeliveryDate(fromDate: string, leadTimeDays: number): string {
  return addDaysISO(fromDate, leadTimeDays);
}
