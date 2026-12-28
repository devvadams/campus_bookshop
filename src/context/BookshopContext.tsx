"use client";

import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import type {
  BookFormat,
  BookItem,
  Genre,
  ImportHistoryEntry,
  PurchaseOrder,
  RestockRecommendation,
  RestockStatus,
  SaleRecord,
  StaffAccount,
  StockMovement,
  SupplierSummary,
  UserRole,
} from "@/lib/types";
import { hasPermission, type Permission } from "@/lib/rbac";
import {
  INITIAL_SALES_RECORDS,
  INITIAL_STAFF_ACCOUNTS,
  buildInitialBooks,
  buildInitialMovements,
  buildRestockRecommendations,
  buildSuppliers,
  getExpectedDeliveryDate,
} from "@/lib/seed-data";
import { formatCurrency, toNaira } from "@/lib/utils";

interface NewBookInput {
  title: string;
  author: string;
  publisher: string;
  genre: Genre;
  format: BookFormat;
  unitPrice: number;
  cost: number;
  availableQty: number;
  safetyStock: number;
  leadTimeDays: number;
}

interface PosLineItem {
  bookId: string;
  quantity: number;
}

interface ToastMessage {
  id: string;
  type: "success" | "error" | "info";
  title: string;
  description?: string;
}

interface BookshopContextValue {
  sales: SaleRecord[];
  books: BookItem[];
  movements: StockMovement[];
  restockRecommendations: RestockRecommendation[];
  purchaseOrders: PurchaseOrder[];
  suppliers: SupplierSummary[];
  importHistory: ImportHistoryEntry[];
  staffAccounts: StaffAccount[];
  activeRole: UserRole;
  activeUser: StaffAccount;
  setActiveRole: (role: UserRole) => void;
  updateStaffRole: (staffId: string, role: UserRole) => void;
  toggleStaffActive: (staffId: string) => void;
  can: (permission: Permission) => boolean;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (toast: Omit<ToastMessage, "id">) => void;

  // Derived KPI metrics
  lowStockBooks: BookItem[];
  urgentRestockCount: number;
  totalAvailableStock: number;
  totalSalesRevenue: number;
  totalProfit: number;

  // Actions
  addBook: (input: NewBookInput) => void;
  adjustStock: (bookId: string, delta: number, type: "Receipt" | "Adjustment", note: string) => void;
  completeSale: (items: PosLineItem[], customerNote?: string) => { ok: boolean; error?: string; orderId?: string };
  updateRestockStatus: (recId: string, status: RestockStatus, editedQty?: number) => void;
  importSalesRecords: (
    validRecords: SaleRecord[],
    meta: { fileName: string; totalRows: number; duplicateRows: number; rejectedRows: number }
  ) => void;
  receivePurchaseOrder: (poId: string) => void;
  resetDemoData: () => void;
}

const BookshopContext = createContext<BookshopContextValue | null>(null);

const INITIAL_IMPORT_HISTORY: ImportHistoryEntry[] = [
  {
    id: "IMP-BASE-001",
    fileName: "Bookstore_Sales_Nigeria.xlsx",
    importedAt: "2026-12-27 23:04",
    totalRows: 700,
    validRows: 700,
    duplicateRows: 0,
    rejectedRows: 0,
    actor: "Bookshop Manager",
  },
];

const INITIAL_PURCHASE_ORDERS: PurchaseOrder[] = [
  {
    id: "PO-2024-092",
    supplierId: "Publisher_013",
    bookTitle: "Book_64",
    format: "Paperback",
    quantity: 35,
    unitCost: toNaira(10.91),
    totalCost: 35 * toNaira(10.91),
    leadTimeDays: 7,
    expectedDate: "2025-01-04",
    createdAt: "2024-12-28",
    status: "Ordered",
  },
  {
    id: "PO-2024-091",
    supplierId: "Publisher_023",
    bookTitle: "Book_1480",
    format: "Hardcover",
    quantity: 28,
    unitCost: toNaira(18.01),
    totalCost: 28 * toNaira(18.01),
    leadTimeDays: 14,
    expectedDate: "2025-01-09",
    createdAt: "2024-12-26",
    status: "Ordered",
  },
];

export function BookshopProvider({ children }: { children: React.ReactNode }) {
  const initialSales = useMemo(() => INITIAL_SALES_RECORDS, []);
  const initialBooks = useMemo(() => buildInitialBooks(initialSales), [initialSales]);
  const initialRecs = useMemo(() => buildRestockRecommendations(initialBooks, 4), [initialBooks]);
  const initialMovs = useMemo(
    () => buildInitialMovements(initialSales, initialBooks),
    [initialSales, initialBooks]
  );

  const [sales, setSales] = useState<SaleRecord[]>(initialSales);
  const [books, setBooks] = useState<BookItem[]>(initialBooks);
  const [movements, setMovements] = useState<StockMovement[]>(initialMovs);
  const [restockRecommendations, setRestockRecommendations] =
    useState<RestockRecommendation[]>(initialRecs);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>(INITIAL_PURCHASE_ORDERS);
  const [importHistory, setImportHistory] = useState<ImportHistoryEntry[]>(INITIAL_IMPORT_HISTORY);
  const [staffAccounts, setStaffAccounts] = useState<StaffAccount[]>(INITIAL_STAFF_ACCOUNTS);
  const [activeRole, setActiveRoleState] = useState<UserRole>("Bookshop Manager");
  const [globalSearch, setGlobalSearch] = useState("");
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((toast: Omit<ToastMessage, "id">) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const can = useCallback((permission: Permission) => hasPermission(activeRole, permission), [activeRole]);

  const activeUser = useMemo(() => {
    return (
      staffAccounts.find((s) => s.role === activeRole && s.active) ??
      staffAccounts[0]
    );
  }, [staffAccounts, activeRole]);

  const setActiveRole = useCallback(
    (role: UserRole) => {
      setActiveRoleState(role);
      pushToast({
        type: "info",
        title: `Switched to ${role}`,
        description: "Navigation and actions updated to match role permissions.",
      });
    },
    [pushToast]
  );

  const requirePermission = useCallback(
    (permission: Permission, actionLabel: string): boolean => {
      if (hasPermission(activeRole, permission)) return true;
      pushToast({
        type: "error",
        title: "Permission Denied",
        description: `${activeRole} cannot ${actionLabel}.`,
      });
      return false;
    },
    [activeRole, pushToast]
  );

  const updateStaffRole = useCallback(
    (staffId: string, role: UserRole) => {
      if (!requirePermission("manage_users", "change staff roles")) return;
      setStaffAccounts((prev) =>
        prev.map((s) => (s.id === staffId ? { ...s, role } : s))
      );
      pushToast({
        type: "success",
        title: "Role Updated",
        description: `Assigned ${role}.`,
      });
    },
    [requirePermission, pushToast]
  );

  const toggleStaffActive = useCallback(
    (staffId: string) => {
      if (!requirePermission("manage_users", "modify account status")) return;
      setStaffAccounts((prev) =>
        prev.map((s) => (s.id === staffId ? { ...s, active: !s.active } : s))
      );
    },
    [requirePermission]
  );

  const suppliers = useMemo(() => buildSuppliers(sales, books), [sales, books]);
  const lowStockBooks = useMemo(
    () => books.filter((b) => b.availableQty < b.reorderLevel),
    [books]
  );
  const urgentRestockCount = useMemo(
    () =>
      restockRecommendations.filter(
        (r) => r.status === "Pending" && r.currentStock < r.reorderPoint
      ).length,
    [restockRecommendations]
  );
  const totalAvailableStock = useMemo(
    () => books.reduce((sum, b) => sum + b.availableQty, 0),
    [books]
  );
  const totalSalesRevenue = useMemo(
    () => Math.round(sales.reduce((sum, s) => sum + s.Sales, 0)),
    [sales]
  );
  const totalProfit = useMemo(
    () => Math.round(sales.reduce((sum, s) => sum + s.Profit, 0)),
    [sales]
  );

  const addBook = useCallback(
    (input: NewBookInput) => {
      if (!requirePermission("manage_books", "register new books")) return;
      const avgDailyDemand = 0.5;
      const reorderLevel = Math.ceil(avgDailyDemand * input.leadTimeDays) + input.safetyStock;
      const id = `BK-${String(books.length + 1).padStart(4, "0")}`;
      const today = new Date().toISOString().slice(0, 10);
      const newBook: BookItem = {
        id,
        isbn: `978-978-${Math.floor(100 + Math.random() * 899)}-${Math.floor(100 + Math.random() * 899)}-${Math.floor(Math.random() * 9)}`,
        title: input.title.trim(),
        author: input.author.trim(),
        publisher: input.publisher.trim() || "Publisher_001",
        genre: input.genre,
        format: input.format,
        unitPrice: Math.round(input.unitPrice),
        cost: Math.round(input.cost),
        availableQty: input.availableQty,
        safetyStock: input.safetyStock,
        reorderLevel,
        leadTimeDays: input.leadTimeDays,
        avgDailyDemand,
        outstandingOrders: 0,
        backorders: 0,
        totalSoldUnits: 0,
        totalRevenue: 0,
        observationCount: 0,
        lastOrderDate: today,
        dateRegistered: today,
      };

      setBooks((prev) => [newBook, ...prev]);
      setMovements((prev) => [
        {
          id: `MOV-O-${Date.now()}`,
          date: today,
          bookTitle: newBook.title,
          format: newBook.format,
          type: "Opening",
          quantityDelta: newBook.availableQty,
          previousQty: 0,
          newQty: newBook.availableQty,
          reference: id,
          actor: activeRole,
          note: "Initial registration",
        },
        ...prev,
      ]);

      pushToast({
        type: "success",
        title: `Added ${newBook.title}`,
        description: `${newBook.availableQty} copies (${newBook.format}) added to catalog.`,
      });
    },
    [books.length, activeRole, pushToast, requirePermission]
  );

  const adjustStock = useCallback(
    (bookId: string, delta: number, type: "Receipt" | "Adjustment", note: string) => {
      if (!requirePermission("adjust_stock", "adjust stock levels")) return;
      const today = new Date().toISOString().slice(0, 10);
      setBooks((prev) =>
        prev.map((b) => {
          if (b.id !== bookId) return b;
          const newQty = Math.max(0, b.availableQty + delta);
          const actualDelta = newQty - b.availableQty;

          setMovements((mPrev) => [
            {
              id: `MOV-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
              date: today,
              bookTitle: b.title,
              format: b.format,
              type,
              quantityDelta: actualDelta,
              previousQty: b.availableQty,
              newQty,
              reference:
                type === "Receipt"
                  ? `RCV-${Date.now().toString().slice(-5)}`
                  : `ADJ-${Date.now().toString().slice(-5)}`,
              actor: activeRole,
              note: note || `${type} recorded`,
            },
            ...mPrev,
          ]);

          setRestockRecommendations((rPrev) =>
            rPrev.map((rec) =>
              rec.bookId === bookId
                ? {
                    ...rec,
                    currentStock: newQty,
                    explanation:
                      newQty === 0
                        ? `Out of stock · ROP ${rec.reorderPoint} (${rec.leadTimeDays}d lead)`
                        : newQty < rec.reorderPoint
                        ? `Stock ${newQty} < ROP ${rec.reorderPoint} (${rec.leadTimeDays}d lead)`
                        : `Stock ${newQty} above ROP ${rec.reorderPoint}`,
                  }
                : rec
            )
          );

          return { ...b, availableQty: newQty };
        })
      );

      pushToast({
        type: "success",
        title: `Stock ${type} Saved`,
        description: `Adjusted by ${delta >= 0 ? "+" : ""}${delta} units.`,
      });
    },
    [activeRole, pushToast, requirePermission]
  );

  const completeSale = useCallback(
    (items: PosLineItem[], customerNote?: string) => {
      if (!hasPermission(activeRole, "use_pos")) {
        return { ok: false, error: `${activeRole} cannot process POS sales.` };
      }
      if (items.length === 0) {
        return { ok: false, error: "Cart is empty." };
      }

      const bookMap = new Map(books.map((b) => [b.id, b]));
      for (const item of items) {
        const b = bookMap.get(item.bookId);
        if (!b) return { ok: false, error: "Selected book not found." };
        if (item.quantity <= 0) return { ok: false, error: "Quantity must be at least 1." };
        if (item.quantity > b.availableQty) {
          return {
            ok: false,
            error: `Only ${b.availableQty} copies available for ${b.title}.`,
          };
        }
      }

      const today = new Date().toISOString().slice(0, 10);
      const baseNum = 300700 + sales.length;
      const orderId = `B3-${baseNum}`;

      const newSales: SaleRecord[] = [];
      const newMovs: StockMovement[] = [];
      const qtyDeductions = new Map<string, number>();

      items.forEach((item, idx) => {
        const b = bookMap.get(item.bookId)!;
        const saleTotal = Math.round(b.unitPrice * item.quantity);
        const costTotal = Math.round(b.cost * item.quantity);
        const profit = saleTotal - costTotal;

        qtyDeductions.set(b.id, item.quantity);

        newSales.push({
          OrderID: items.length > 1 ? `${orderId}-${idx + 1}` : orderId,
          OrderDate: today,
          PublisherID: b.publisher,
          BookTitle: b.title,
          Author: b.author,
          Genre: b.genre,
          Format: b.format,
          Quantity: item.quantity,
          UnitPrice: b.unitPrice,
          Sales: saleTotal,
          Cost: costTotal,
          Profit: profit,
          Country: "Nigeria",
          State: "Nasarawa",
          City: "Lafia",
          Region: "North-Central",
        });

        newMovs.push({
          id: `MOV-POS-${Date.now()}-${idx}`,
          date: today,
          bookTitle: b.title,
          format: b.format,
          type: "Sale",
          quantityDelta: -item.quantity,
          previousQty: b.availableQty,
          newQty: b.availableQty - item.quantity,
          reference: orderId,
          actor: activeRole,
          note: customerNote?.trim() || "Walk-in POS sale",
        });
      });

      setSales((prev) => [...newSales, ...prev]);
      setMovements((prev) => [...newMovs, ...prev]);
      setBooks((prev) =>
        prev.map((b) => {
          const dec = qtyDeductions.get(b.id);
          if (!dec) return b;
          const addedRev = Math.round(b.unitPrice * dec);
          return {
            ...b,
            availableQty: b.availableQty - dec,
            totalSoldUnits: b.totalSoldUnits + dec,
            totalRevenue: Math.round(b.totalRevenue + addedRev),
            observationCount: b.observationCount + 1,
            lastOrderDate: today,
          };
        })
      );

      setRestockRecommendations((prev) =>
        prev.map((rec) => {
          const dec = qtyDeductions.get(rec.bookId);
          if (!dec) return rec;
          const updatedStock = Math.max(0, rec.currentStock - dec);
          return {
            ...rec,
            currentStock: updatedStock,
            suggestedQty: rec.suggestedQty + dec,
            estimatedCost: Math.round((rec.suggestedQty + dec) * rec.unitCost),
            explanation:
              updatedStock === 0
                ? `Out of stock · ROP ${rec.reorderPoint} (${rec.leadTimeDays}d lead)`
                : `Stock ${updatedStock} < ROP ${rec.reorderPoint} (${rec.leadTimeDays}d lead)`,
          };
        })
      );

      const grandTotal = newSales.reduce((s, r) => s + r.Sales, 0);
      pushToast({
        type: "success",
        title: `Sale Completed (${orderId})`,
        description: `${formatCurrency(grandTotal)} · stock updated automatically.`,
      });

      return { ok: true, orderId };
    },
    [books, sales.length, activeRole, pushToast]
  );

  const updateRestockStatus = useCallback(
    (recId: string, status: RestockStatus, editedQty?: number) => {
      if (!requirePermission("approve_restock", "approve or edit restock requests")) return;
      const target = restockRecommendations.find((r) => r.id === recId);
      if (!target) return;

      const finalQty =
        editedQty !== undefined ? Math.max(1, Math.round(editedQty)) : target.suggestedQty;
      const finalCost = Math.round(finalQty * target.unitCost);
      const today = new Date().toISOString().slice(0, 10);

      setRestockRecommendations((prev) =>
        prev.map((r) =>
          r.id === recId
            ? {
                ...r,
                status,
                suggestedQty: finalQty,
                estimatedCost: finalCost,
                updatedAt: today,
              }
            : r
        )
      );

      if (status === "Approved") {
        const poId = `PO-${new Date().getFullYear()}-${String(100 + purchaseOrders.length)}`;
        setPurchaseOrders((prev) => [
          {
            id: poId,
            supplierId: target.publisher,
            bookTitle: target.bookTitle,
            format: target.format,
            quantity: finalQty,
            unitCost: target.unitCost,
            totalCost: finalCost,
            leadTimeDays: target.leadTimeDays,
            expectedDate: getExpectedDeliveryDate(today, target.leadTimeDays),
            createdAt: today,
            status: "Ordered",
          },
          ...prev,
        ]);
        pushToast({
          type: "success",
          title: `Approved ${target.bookTitle}`,
          description: `${poId} created · ${finalQty} units (${formatCurrency(finalCost)}).`,
        });
      } else if (status === "Rejected") {
        pushToast({
          type: "info",
          title: `Rejected ${target.bookTitle}`,
        });
      } else {
        pushToast({
          type: "info",
          title: `Updated ${target.bookTitle}`,
          description: `Order quantity set to ${finalQty} units.`,
        });
      }
    },
    [restockRecommendations, purchaseOrders.length, pushToast, requirePermission]
  );

  const importSalesRecords = useCallback(
    (
      validRecords: SaleRecord[],
      meta: { fileName: string; totalRows: number; duplicateRows: number; rejectedRows: number }
    ) => {
      if (!requirePermission("import_data", "import historical sales")) return;
      if (validRecords.length === 0) {
        pushToast({
          type: "error",
          title: "Nothing to Import",
          description: "No valid new records found.",
        });
        return;
      }

      setSales((prev) => {
        const merged = [...validRecords, ...prev];
        merged.sort((a, b) => b.OrderDate.localeCompare(a.OrderDate));
        return merged;
      });

      const now = new Date();
      const stamp = `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`;
      setImportHistory((prev) => [
        {
          id: `IMP-${Date.now().toString().slice(-5)}`,
          fileName: meta.fileName,
          importedAt: stamp,
          totalRows: meta.totalRows,
          validRows: validRecords.length,
          duplicateRows: meta.duplicateRows,
          rejectedRows: meta.rejectedRows,
          actor: activeRole,
        },
        ...prev,
      ]);

      pushToast({
        type: "success",
        title: `Imported ${validRecords.length} Records`,
        description: `${meta.duplicateRows} duplicates · ${meta.rejectedRows} rejected.`,
      });
    },
    [activeRole, pushToast, requirePermission]
  );

  const receivePurchaseOrder = useCallback(
    (poId: string) => {
      if (!requirePermission("receive_po", "receive purchase orders")) return;
      const po = purchaseOrders.find((p) => p.id === poId);
      if (!po || po.status === "Received") return;

      setPurchaseOrders((prev) =>
        prev.map((p) => (p.id === poId ? { ...p, status: "Received" } : p))
      );
      const book = books.find((b) => b.title === po.bookTitle);
      if (book) {
        adjustStock(book.id, po.quantity, "Receipt", `Received ${po.id}`);
      }
    },
    [purchaseOrders, books, adjustStock, requirePermission]
  );

  const resetDemoData = useCallback(() => {
    setSales(initialSales);
    setBooks(initialBooks);
    setMovements(initialMovs);
    setRestockRecommendations(initialRecs);
    setPurchaseOrders(INITIAL_PURCHASE_ORDERS);
    setImportHistory(INITIAL_IMPORT_HISTORY);
    setStaffAccounts(INITIAL_STAFF_ACCOUNTS);
    pushToast({
      type: "info",
      title: "Data Reset",
      description: "Restored the original 700 sales records.",
    });
  }, [initialSales, initialBooks, initialMovs, initialRecs, pushToast]);

  const value = useMemo(
    () => ({
      sales,
      books,
      movements,
      restockRecommendations,
      purchaseOrders,
      suppliers,
      importHistory,
      staffAccounts,
      activeRole,
      activeUser,
      setActiveRole,
      updateStaffRole,
      toggleStaffActive,
      can,
      globalSearch,
      setGlobalSearch,
      toasts,
      dismissToast,
      pushToast,
      lowStockBooks,
      urgentRestockCount,
      totalAvailableStock,
      totalSalesRevenue,
      totalProfit,
      addBook,
      adjustStock,
      completeSale,
      updateRestockStatus,
      importSalesRecords,
      receivePurchaseOrder,
      resetDemoData,
    }),
    [
      sales,
      books,
      movements,
      restockRecommendations,
      purchaseOrders,
      suppliers,
      importHistory,
      staffAccounts,
      activeRole,
      activeUser,
      setActiveRole,
      updateStaffRole,
      toggleStaffActive,
      can,
      globalSearch,
      toasts,
      dismissToast,
      pushToast,
      lowStockBooks,
      urgentRestockCount,
      totalAvailableStock,
      totalSalesRevenue,
      totalProfit,
      addBook,
      adjustStock,
      completeSale,
      updateRestockStatus,
      importSalesRecords,
      receivePurchaseOrder,
      resetDemoData,
    ]
  );

  return <BookshopContext.Provider value={value}>{children}</BookshopContext.Provider>;
}

export function useBookshop(): BookshopContextValue {
  const ctx = useContext(BookshopContext);
  if (!ctx) {
    throw new Error("useBookshop must be used inside BookshopProvider");
  }
  return ctx;
}
