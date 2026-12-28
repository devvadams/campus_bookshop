"use client";

import React, { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { useBookshop } from "@/context/BookshopContext";
import { cn, formatDate, getStockStatus } from "@/lib/utils";
import { FormatBadge, StockStatusPill } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { AccessGuard } from "@/components/AccessGuard";

export default function InventoryPage() {
  const { books, movements, adjustStock, can } = useBookshop();
  const canAdjust = can("adjust_stock");

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"All" | "Sale" | "Receipt" | "Adjustment" | "Opening">("All");
  const [adjustOpen, setAdjustOpen] = useState(false);

  const [selectedBookId, setSelectedBookId] = useState(books[0]?.id ?? "");
  const [adjType, setAdjType] = useState<"Receipt" | "Adjustment">("Receipt");
  const [adjQty, setAdjQty] = useState("10");
  const [adjNote, setAdjNote] = useState("");

  const filteredMovements = useMemo(() => {
    const q = search.trim().toLowerCase();
    return movements.filter((m) => {
      if (typeFilter !== "All" && m.type !== typeFilter) return false;
      if (
        q &&
        !m.bookTitle.toLowerCase().includes(q) &&
        !m.reference.toLowerCase().includes(q) &&
        !m.note.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [movements, typeFilter, search]);

  const urgentBooks = useMemo(
    () => books.filter((b) => b.availableQty < b.reorderLevel).slice(0, 8),
    [books]
  );

  const handleAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Math.round(Number(adjQty));
    if (!selectedBookId || !Number.isFinite(num) || num === 0) return;
    const delta = adjType === "Receipt" ? Math.abs(num) : num;
    adjustStock(selectedBookId, delta, adjType, adjNote);
    setAdjNote("");
    setAdjustOpen(false);
  };

  return (
    <AccessGuard permission="view_inventory" pageTitle="Inventory">
      <div className="space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#000000] sm:text-3xl">
              Inventory
            </h1>
            <p className="mt-1 text-sm text-neutral-500">
              Monitor low-stock titles and review every stock movement.
            </p>
          </div>

          {canAdjust && (
            <button
              type="button"
              onClick={() => setAdjustOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#9D7A26] px-4 py-2 text-sm font-medium text-white hover:bg-[#83651E]"
            >
              <Plus className="h-4 w-4" />
              Record movement
            </button>
          )}
        </div>

        {/* Watchlist */}
        <section className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#000000]">Low-stock watchlist</h2>
            <span className="text-xs text-neutral-500">Below reorder point</span>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {urgentBooks.map((b) => {
              const st = getStockStatus(b.availableQty, b.reorderLevel, b.safetyStock);
              return (
                <div
                  key={b.id}
                  className="rounded-xl border border-neutral-200 bg-[#FAF9F6] p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#000000]">{b.title}</p>
                      <p className="truncate text-[11px] text-neutral-500">{b.publisher}</p>
                    </div>
                    <StockStatusPill status={st} />
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs">
                    <span className="font-mono font-medium text-[#000000]">
                      {b.availableQty} / {b.reorderLevel} ROP
                    </span>
                    {canAdjust && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedBookId(b.id);
                          setAdjType("Receipt");
                          setAdjQty(String(Math.max(10, b.reorderLevel - b.availableQty + 10)));
                          setAdjustOpen(true);
                        }}
                        className="font-medium text-[#9D7A26] hover:underline"
                      >
                        Receive
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Ledger */}
        <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
          <div className="flex flex-col justify-between gap-3 border-b border-neutral-100 p-4 sm:flex-row sm:items-center sm:px-6">
            <div className="flex flex-wrap items-center gap-1.5">
              {(["All", "Sale", "Receipt", "Adjustment", "Opening"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTypeFilter(t)}
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                    typeFilter === t
                      ? "bg-[#9D7A26] text-white"
                      : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                  )}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search book or ref..."
                className="w-full rounded-xl border border-neutral-200 bg-[#FAF9F6] py-1.5 pl-8 pr-3 text-xs focus:border-[#9D7A26] focus:bg-white focus:outline-none sm:w-56"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-xs">
              <thead className="border-b border-neutral-100 bg-[#FAF9F6] text-[11px] font-medium text-neutral-500">
                <tr>
                  <th className="px-5 py-3 sm:px-6">Date</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Book</th>
                  <th className="px-4 py-3">Reference</th>
                  <th className="px-4 py-3 text-right">Change</th>
                  <th className="px-4 py-3 text-right">Balance</th>
                  <th className="px-4 py-3">Staff</th>
                  <th className="px-5 py-3 sm:px-6">Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filteredMovements.map((m) => (
                  <tr key={m.id} className="hover:bg-[#FAF9F6]">
                    <td className="px-5 py-3.5 text-neutral-500 sm:px-6">{formatDate(m.date)}</td>
                    <td className="px-4 py-3.5">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                          m.type === "Receipt" && "bg-[#F7F3E8] text-[#9D7A26]",
                          m.type === "Sale" && "bg-[#F7F3E8] text-[#9D7A26]",
                          m.type === "Adjustment" && "bg-[#F7F3E8] text-[#9D7A26]",
                          m.type === "Opening" && "bg-neutral-100 text-neutral-600"
                        )}
                      >
                        {m.type}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-[#000000]">{m.bookTitle}</span>
                        <FormatBadge format={m.format} />
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-neutral-500">{m.reference}</td>
                    <td
                      className={cn(
                        "px-4 py-3.5 text-right font-mono font-semibold",
                        m.quantityDelta >= 0 ? "text-[#9D7A26]" : "text-rose-600"
                      )}
                    >
                      {m.quantityDelta >= 0 ? `+${m.quantityDelta}` : m.quantityDelta}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-neutral-500">
                      {m.previousQty} → <span className="font-medium text-[#000000]">{m.newQty}</span>
                    </td>
                    <td className="px-4 py-3.5 text-neutral-600">{m.actor}</td>
                    <td className="px-5 py-3.5 text-neutral-500 sm:px-6">{m.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <Modal
          open={adjustOpen}
          onClose={() => setAdjustOpen(false)}
          title="Record stock movement"
          description="Updates on-hand inventory and adds a ledger entry."
          maxWidthClass="max-w-md"
        >
          <form onSubmit={handleAdjustSubmit} className="space-y-4 text-sm">
            <div>
              <label className="mb-1 block text-xs font-medium text-neutral-600">Book</label>
              <select
                value={selectedBookId}
                onChange={(e) => setSelectedBookId(e.target.value)}
                className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm focus:border-[#9D7A26] focus:outline-none"
              >
                {books.slice(0, 120).map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title} ({b.format}) — {b.availableQty} on hand
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-neutral-600">Type</label>
                <select
                  value={adjType}
                  onChange={(e) => setAdjType(e.target.value as "Receipt" | "Adjustment")}
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm focus:border-[#9D7A26] focus:outline-none"
                >
                  <option value="Receipt">Receipt (+)</option>
                  <option value="Adjustment">Adjustment (+/−)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-neutral-600">Quantity</label>
                <input
                  type="number"
                  required
                  value={adjQty}
                  onChange={(e) => setAdjQty(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 font-mono text-sm focus:border-[#9D7A26] focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-neutral-600">Note</label>
              <input
                value={adjNote}
                onChange={(e) => setAdjNote(e.target.value)}
                placeholder="e.g. Supplier delivery note"
                className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm focus:border-[#9D7A26] focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAdjustOpen(false)}
                className="rounded-xl border border-neutral-200 px-4 py-2 text-xs font-medium text-neutral-700 hover:bg-[#FAF9F6]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#9D7A26] px-4 py-2 text-xs font-medium text-white hover:bg-[#83651E]"
              >
                Save
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </AccessGuard>
  );
}
