"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { useBookshop } from "@/context/BookshopContext";
import { ALL_FORMATS, type RestockRecommendation, type RestockStatus } from "@/lib/types";
import { cn, formatCurrency, formatNumber } from "@/lib/utils";
import { FormatBadge, RestockStatusPill } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { AccessGuard } from "@/components/AccessGuard";

export default function PredictiveRestockingPage() {
  const { restockRecommendations, updateRestockStatus, can } = useBookshop();
  const canApprove = can("approve_restock");

  const [statusFilter, setStatusFilter] = useState<"All" | RestockStatus>("All");
  const [formatFilter, setFormatFilter] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [editingRec, setEditingRec] = useState<RestockRecommendation | null>(null);
  const [editedQtyInput, setEditedQtyInput] = useState<string>("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return restockRecommendations.filter((rec) => {
      if (statusFilter !== "All" && rec.status !== statusFilter) return false;
      if (formatFilter !== "All" && rec.format !== formatFilter) return false;
      if (
        q &&
        !rec.bookTitle.toLowerCase().includes(q) &&
        !rec.publisher.toLowerCase().includes(q) &&
        !rec.genre.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [restockRecommendations, statusFilter, formatFilter, search]);

  const summary = useMemo(() => {
    const active = restockRecommendations.filter((r) => r.status !== "Rejected");
    const belowRop = restockRecommendations.filter((r) => r.currentStock < r.reorderPoint).length;
    const totalUnits = active.reduce((s, r) => s + r.suggestedQty, 0);
    const totalCost = active.reduce((s, r) => s + r.estimatedCost, 0);
    const pendingCount = restockRecommendations.filter((r) => r.status === "Pending").length;
    const approvedCount = restockRecommendations.filter((r) => r.status === "Approved").length;
    return { belowRop, totalUnits, totalCost, pendingCount, approvedCount };
  }, [restockRecommendations]);

  const openEditModal = (rec: RestockRecommendation) => {
    setEditingRec(rec);
    setEditedQtyInput(String(rec.suggestedQty));
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRec) return;
    const parsed = Number(editedQtyInput);
    if (!Number.isFinite(parsed) || parsed < 1) return;
    updateRestockStatus(editingRec.id, editingRec.status, parsed);
    setEditingRec(null);
  };

  return (
    <AccessGuard permission="view_restocking" pageTitle="Predictive Restocking">
      <div className="space-y-8">
        {/* Clean Header */}
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#000000] sm:text-3xl">
              Predictive Restocking
            </h1>
            <p className="mt-1 text-sm text-neutral-500">
              Reorder suggestions calculated from stock levels, lead time, and forecasted demand.
            </p>
          </div>
          <Link
            href="/guide#restocking"
            className="text-xs font-medium text-neutral-500 underline-offset-4 hover:text-[#9D7A26] hover:underline"
          >
            View ROP calculation
          </Link>
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
            <p className="text-xs font-medium text-neutral-500">Below Reorder Point</p>
            <p className="mt-2.5 text-3xl font-semibold tabular-nums text-[#000000]">
              {formatNumber(summary.belowRop)}
            </p>
            <p className="mt-1.5 text-xs text-neutral-500">
              {summary.pendingCount} pending · {summary.approvedCount} approved
            </p>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
            <p className="text-xs font-medium text-neutral-500">Suggested Reorder Units</p>
            <p className="mt-2.5 text-3xl font-semibold tabular-nums text-[#000000]">
              {formatNumber(summary.totalUnits)}
            </p>
            <p className="mt-1.5 text-xs text-neutral-500">Excludes rejected requests</p>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
            <p className="text-xs font-medium text-neutral-500">Estimated Restock Cost</p>
            <p className="mt-2.5 text-3xl font-semibold tabular-nums text-[#000000]">
              {formatCurrency(summary.totalCost, true)}
            </p>
            <p className="mt-1.5 text-xs text-neutral-500">
              {formatCurrency(summary.totalCost)} total
            </p>
          </div>
        </div>

        {/* Table Card */}
        <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
          <div className="flex flex-col justify-between gap-3 border-b border-neutral-100 p-4 sm:flex-row sm:items-center sm:px-6">
            <div className="flex flex-wrap items-center gap-1.5">
              {(["All", "Pending", "Approved", "Rejected"] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                    statusFilter === status
                      ? "bg-[#9D7A26] text-white"
                      : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                  )}
                >
                  {status}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter title or publisher..."
                  className="w-full rounded-xl border border-neutral-200 bg-[#FAF9F6] py-1.5 pl-8 pr-3 text-xs text-[#000000] focus:border-[#9D7A26] focus:bg-white focus:outline-none sm:w-52"
                />
              </div>
              <select
                value={formatFilter}
                onChange={(e) => setFormatFilter(e.target.value)}
                className="rounded-xl border border-neutral-200 bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#000000] focus:border-[#9D7A26] focus:outline-none"
              >
                <option value="All">All formats</option>
                {ALL_FORMATS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {!canApprove && (
            <div className="border-b border-neutral-100 bg-[#FAF9F6] px-5 py-2.5 text-xs text-neutral-500 sm:px-6">
              Read-only view — only Bookshop Managers and Administrators can approve, edit, or reject restock orders.
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1060px] text-left text-xs">
              <thead className="border-b border-neutral-100 bg-[#FAF9F6] text-[11px] font-medium text-neutral-500">
                <tr>
                  <th className="px-5 py-3.5 sm:px-6">Book</th>
                  <th className="px-3 py-3.5">Publisher</th>
                  <th className="px-3 py-3.5 text-right">Stock</th>
                  <th className="px-3 py-3.5 text-right">Safety</th>
                  <th className="px-3 py-3.5 text-right">ROP</th>
                  <th className="px-3 py-3.5 text-right">Forecast</th>
                  <th className="px-3 py-3.5 text-center">Lead</th>
                  <th className="px-3 py-3.5 text-right">Order Qty</th>
                  <th className="px-3 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right sm:px-6">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="px-6 py-14 text-center text-sm text-neutral-400">
                      No matching recommendations.
                    </td>
                  </tr>
                ) : (
                  filtered.slice(0, 40).map((rec) => (
                    <tr key={rec.id} className="transition-colors hover:bg-[#FAF9F6]">
                      <td className="px-5 py-4 sm:px-6">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-[#000000]">
                            {rec.bookTitle}
                          </span>
                          <FormatBadge format={rec.format} />
                        </div>
                        <p className="mt-1 text-[11px] text-neutral-500">{rec.explanation}</p>
                      </td>
                      <td className="px-3 py-4 text-neutral-600">{rec.publisher}</td>
                      <td className="px-3 py-4 text-right font-mono font-semibold">
                        <span
                          className={
                            rec.currentStock === 0
                              ? "text-rose-600"
                              : rec.currentStock < rec.safetyStock
                              ? "text-orange-600"
                              : "text-[#9D7A26]"
                          }
                        >
                          {rec.currentStock}
                        </span>
                      </td>
                      <td className="px-3 py-4 text-right font-mono text-neutral-500">
                        {rec.safetyStock}
                      </td>
                      <td className="px-3 py-4 text-right font-mono font-medium text-[#000000]">
                        {rec.reorderPoint}
                      </td>
                      <td className="px-3 py-4 text-right">
                        <p className="font-mono font-medium text-[#000000]">
                          {rec.forecastedDemand}
                        </p>
                        <p className="text-[10px] text-neutral-400">{rec.modelUsed}</p>
                      </td>
                      <td className="px-3 py-4 text-center font-mono text-neutral-600">
                        {rec.leadTimeDays}d
                      </td>
                      <td className="px-3 py-4 text-right">
                        <p className="font-mono text-sm font-semibold text-[#9D7A26]">
                          {rec.suggestedQty}
                        </p>
                        <p className="text-[10px] text-neutral-500">
                          {formatCurrency(rec.estimatedCost)}
                        </p>
                      </td>
                      <td className="px-3 py-4">
                        <RestockStatusPill status={rec.status} />
                      </td>
                      <td className="px-5 py-4 sm:px-6">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => updateRestockStatus(rec.id, "Approved")}
                            disabled={!canApprove || rec.status === "Approved"}
                            className="rounded-lg bg-[#9D7A26] px-2.5 py-1.5 text-[11px] font-medium text-white transition-colors hover:bg-[#83651E] disabled:cursor-not-allowed disabled:opacity-35"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(rec)}
                            disabled={!canApprove}
                            className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-neutral-700 transition-colors hover:bg-[#FAF9F6] disabled:cursor-not-allowed disabled:opacity-35"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => updateRestockStatus(rec.id, "Rejected")}
                            disabled={!canApprove || rec.status === "Rejected"}
                            className="rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-rose-600 transition-colors hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-35"
                          >
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {filtered.length > 40 && (
            <div className="border-t border-neutral-100 bg-[#FAF9F6] px-5 py-3 text-xs text-neutral-500 sm:px-6">
              Showing 40 of {filtered.length} items. Use search or filters to narrow.
            </div>
          )}
        </section>

        {/* Edit Qty Modal */}
        <Modal
          open={Boolean(editingRec)}
          onClose={() => setEditingRec(null)}
          title={`Edit order quantity — ${editingRec?.bookTitle ?? ""}`}
          description={editingRec?.explanation}
          maxWidthClass="max-w-md"
        >
          {editingRec && (
            <form onSubmit={handleSaveEdit} className="space-y-5">
              <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#FAF9F6] p-3.5 text-center text-xs">
                <div>
                  <p className="text-neutral-500">Stock</p>
                  <p className="mt-1 font-mono text-sm font-semibold text-[#000000]">
                    {editingRec.currentStock}
                  </p>
                </div>
                <div>
                  <p className="text-neutral-500">ROP</p>
                  <p className="mt-1 font-mono text-sm font-semibold text-[#000000]">
                    {editingRec.reorderPoint}
                  </p>
                </div>
                <div>
                  <p className="text-neutral-500">Unit cost</p>
                  <p className="mt-1 font-mono text-sm font-semibold text-[#000000]">
                    {formatCurrency(editingRec.unitCost)}
                  </p>
                </div>
              </div>

              <div>
                <label
                  htmlFor="edit-qty"
                  className="mb-1.5 block text-xs font-medium text-neutral-600"
                >
                  Order quantity
                </label>
                <input
                  id="edit-qty"
                  type="number"
                  min={1}
                  step={1}
                  required
                  value={editedQtyInput}
                  onChange={(e) => setEditedQtyInput(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 font-mono text-sm font-semibold text-[#000000] focus:border-[#9D7A26] focus:outline-none focus:ring-2 focus:ring-[#9D7A26]/20"
                />
                <p className="mt-2 text-xs text-neutral-500">
                  Estimated cost:{" "}
                  <span className="font-semibold text-[#000000]">
                    {formatCurrency(Math.max(0, Number(editedQtyInput) || 0) * editingRec.unitCost)}
                  </span>
                </p>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingRec(null)}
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
          )}
        </Modal>
      </div>
    </AccessGuard>
  );
}
