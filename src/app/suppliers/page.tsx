"use client";

import React, { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useBookshop } from "@/context/BookshopContext";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import { FormatBadge } from "@/components/ui/Badge";
import { AccessGuard } from "@/components/AccessGuard";

export default function SuppliersPage() {
  const { suppliers, purchaseOrders, receivePurchaseOrder, can } = useBookshop();
  const canReceive = can("receive_po");
  const [search, setSearch] = useState("");

  const filteredSuppliers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return suppliers.filter(
      (s) => !q || s.id.toLowerCase().includes(q) || s.name.toLowerCase().includes(q)
    );
  }, [suppliers, search]);

  return (
    <AccessGuard permission="view_suppliers" pageTitle="Suppliers">
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#000000] sm:text-3xl">
            Suppliers
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            {suppliers.length} publishers and active purchase orders.
          </p>
        </div>

        <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
          <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4 sm:px-6">
            <h2 className="text-base font-semibold text-[#000000]">Purchase orders</h2>
            <span className="text-xs text-neutral-500">
              {purchaseOrders.filter((p) => p.status === "Ordered").length} open
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] text-left text-xs">
              <thead className="border-b border-neutral-100 bg-[#FAF9F6] text-[11px] font-medium text-neutral-500">
                <tr>
                  <th className="px-5 py-3 sm:px-6">PO</th>
                  <th className="px-4 py-3">Publisher</th>
                  <th className="px-4 py-3">Book</th>
                  <th className="px-4 py-3 text-right">Qty</th>
                  <th className="px-4 py-3 text-right">Cost</th>
                  <th className="px-4 py-3">ETA</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right sm:px-6">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {purchaseOrders.map((po) => (
                  <tr key={po.id} className="hover:bg-[#FAF9F6]">
                    <td className="px-5 py-3.5 font-mono font-medium text-[#000000] sm:px-6">
                      {po.id}
                    </td>
                    <td className="px-4 py-3.5 text-neutral-600">{po.supplierId}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-[#000000]">{po.bookTitle}</span>
                        <FormatBadge format={po.format} />
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono">{po.quantity}</td>
                    <td className="px-4 py-3.5 text-right font-mono font-medium">
                      {formatCurrency(po.totalCost)}
                    </td>
                    <td className="px-4 py-3.5 text-neutral-500">
                      {formatDate(po.expectedDate)} ({po.leadTimeDays}d)
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                          po.status === "Received"
                            ? "bg-[#F7F3E8] text-[#9D7A26]"
                            : "bg-[#F7F3E8] text-[#9D7A26]"
                        )}
                      >
                        {po.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right sm:px-6">
                      {po.status === "Ordered" ? (
                        <button
                          type="button"
                          disabled={!canReceive}
                          onClick={() => receivePurchaseOrder(po.id)}
                          className="rounded-lg bg-[#9D7A26] px-3 py-1.5 text-[11px] font-medium text-white hover:bg-[#83651E] disabled:opacity-40"
                        >
                          Mark received
                        </button>
                      ) : (
                        <span className="text-[11px] font-medium text-[#9D7A26]">Stocked</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
          <div className="flex flex-col justify-between gap-3 border-b border-neutral-100 p-4 sm:flex-row sm:items-center sm:px-6">
            <h2 className="text-base font-semibold text-[#000000]">Publisher directory</h2>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search publisher..."
                className="w-full rounded-xl border border-neutral-200 bg-[#FAF9F6] py-1.5 pl-8 pr-3 text-xs focus:border-[#9D7A26] focus:bg-white focus:outline-none sm:w-52"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-xs">
              <thead className="border-b border-neutral-100 bg-[#FAF9F6] text-[11px] font-medium text-neutral-500">
                <tr>
                  <th className="px-5 py-3 sm:px-6">Publisher</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3 text-center">Lead Time</th>
                  <th className="px-4 py-3 text-right">Titles</th>
                  <th className="px-4 py-3 text-right">Units Sold</th>
                  <th className="px-5 py-3 text-right sm:px-6">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filteredSuppliers.slice(0, 30).map((s) => (
                  <tr key={s.id} className="hover:bg-[#FAF9F6]">
                    <td className="px-5 py-3.5 sm:px-6">
                      <p className="font-medium text-[#000000]">{s.id}</p>
                      <p className="text-[11px] text-neutral-500">{s.name}</p>
                    </td>
                    <td className="px-4 py-3.5 text-neutral-600">
                      <p>{s.contactEmail}</p>
                      <p className="text-[11px] text-neutral-400">{s.phone}</p>
                    </td>
                    <td className="px-4 py-3.5 text-center font-mono text-neutral-600">
                      {s.leadTimeDays}d
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono">{s.booksCount}</td>
                    <td className="px-4 py-3.5 text-right font-mono">{s.totalUnitsSold}</td>
                    <td className="px-5 py-3.5 text-right font-mono font-medium text-[#000000] sm:px-6">
                      {formatCurrency(s.totalRevenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AccessGuard>
  );
}
