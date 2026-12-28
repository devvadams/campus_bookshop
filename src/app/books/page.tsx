"use client";

import React, { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Download, Plus, Search } from "lucide-react";
import { useBookshop } from "@/context/BookshopContext";
import {
  ALL_FORMATS,
  ALL_GENRES,
  type BookFormat,
  type BookItem,
  type Genre,
  type StockStatus,
} from "@/lib/types";
import { downloadCSV, formatCurrency, formatDate, getStockStatus } from "@/lib/utils";
import { FormatBadge, StockStatusPill } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { ImportSalesModal } from "@/components/ImportSalesModal";
import { AccessGuard } from "@/components/AccessGuard";

const PAGE_SIZE = 15;

export default function BooksCatalogPage() {
  const { books, globalSearch, addBook, can } = useBookshop();
  const canManage = can("manage_books");
  const canImport = can("import_data");

  const [localSearch, setLocalSearch] = useState("");
  const [genreFilter, setGenreFilter] = useState<string>("All");
  const [formatFilter, setFormatFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<"All" | StockStatus>("All");
  const [page, setPage] = useState(1);

  const [importOpen, setImportOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [viewBook, setViewBook] = useState<BookItem | null>(null);

  const [formTitle, setFormTitle] = useState("");
  const [formAuthor, setFormAuthor] = useState("");
  const [formPublisher, setFormPublisher] = useState("Publisher_044");
  const [formGenre, setFormGenre] = useState<Genre>("Non-Fiction");
  const [formFormat, setFormFormat] = useState<BookFormat>("Paperback");
  const [formPrice, setFormPrice] = useState("35000");
  const [formCost, setFormCost] = useState("22000");
  const [formQty, setFormQty] = useState("30");
  const [formSafety, setFormSafety] = useState("8");
  const [formLead, setFormLead] = useState("7");

  const effectiveQuery = (localSearch || globalSearch).trim().toLowerCase();

  const filteredBooks = useMemo(() => {
    return books.filter((b) => {
      if (genreFilter !== "All" && b.genre !== genreFilter) return false;
      if (formatFilter !== "All" && b.format !== formatFilter) return false;
      const st = getStockStatus(b.availableQty, b.reorderLevel, b.safetyStock);
      if (statusFilter !== "All" && st !== statusFilter) return false;
      if (
        effectiveQuery &&
        !b.title.toLowerCase().includes(effectiveQuery) &&
        !b.author.toLowerCase().includes(effectiveQuery) &&
        !b.publisher.toLowerCase().includes(effectiveQuery) &&
        !b.isbn.toLowerCase().includes(effectiveQuery)
      ) {
        return false;
      }
      return true;
    });
  }, [books, genreFilter, formatFilter, statusFilter, effectiveQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredBooks.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filteredBooks.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleExportCSV = () => {
    downloadCSV(
      "FULAFIA_Book_Catalog_NGN.csv",
      [
        "BookID",
        "ISBN",
        "BookTitle",
        "Author",
        "Publisher",
        "Genre",
        "Format",
        "UnitPrice_NGN",
        "Cost_NGN",
        "AvailableQty",
        "ReorderLevel",
        "Status",
      ],
      filteredBooks.map((b) => [
        b.id,
        b.isbn,
        b.title,
        b.author,
        b.publisher,
        b.genre,
        b.format,
        b.unitPrice,
        b.cost,
        b.availableQty,
        b.reorderLevel,
        getStockStatus(b.availableQty, b.reorderLevel, b.safetyStock),
      ])
    );
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formAuthor.trim()) return;
    addBook({
      title: formTitle,
      author: formAuthor,
      publisher: formPublisher,
      genre: formGenre,
      format: formFormat,
      unitPrice: Number(formPrice) || 25000,
      cost: Number(formCost) || 15000,
      availableQty: Math.max(0, Math.round(Number(formQty) || 0)),
      safetyStock: Math.max(1, Math.round(Number(formSafety) || 5)),
      leadTimeDays: Math.max(1, Math.round(Number(formLead) || 7)),
    });
    setFormTitle("");
    setFormAuthor("");
    setAddOpen(false);
  };

  return (
    <AccessGuard permission="view_books" pageTitle="Books Catalog">
      <div className="space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#000000] sm:text-3xl">
              Books
            </h1>
            <p className="mt-1 text-sm text-neutral-500">
              {books.length} registered titles across 8 genres and 4 formats.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3.5 py-2 text-xs font-medium text-neutral-700 hover:bg-[#FAF9F6]"
            >
              <Download className="h-3.5 w-3.5" />
              Export
            </button>
            {canImport && (
              <button
                type="button"
                onClick={() => setImportOpen(true)}
                className="rounded-xl border border-[#E2D4AE] bg-[#F7F3E8] px-3.5 py-2 text-xs font-medium text-[#9D7A26] hover:bg-[#EFE6CF]"
              >
                Import CSV
              </button>
            )}
            {canManage && (
              <button
                type="button"
                onClick={() => setAddOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#9D7A26] px-4 py-2 text-xs font-medium text-white hover:bg-[#83651E]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Book
              </button>
            )}
          </div>
        </div>

        <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
          <div className="grid grid-cols-1 gap-3 border-b border-neutral-100 p-4 sm:grid-cols-2 lg:grid-cols-5 sm:px-6">
            <div className="relative lg:col-span-2">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                type="search"
                value={localSearch}
                onChange={(e) => {
                  setLocalSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search title, author, publisher..."
                className="w-full rounded-xl border border-neutral-200 bg-[#FAF9F6] py-2 pl-9 pr-3 text-sm text-[#000000] focus:border-[#9D7A26] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9D7A26]/20"
              />
            </div>

            <select
              value={genreFilter}
              onChange={(e) => {
                setGenreFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-neutral-200 bg-[#FAF9F6] px-3 py-2 text-sm text-[#000000] focus:border-[#9D7A26] focus:outline-none"
            >
              <option value="All">All genres</option>
              {ALL_GENRES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>

            <select
              value={formatFilter}
              onChange={(e) => {
                setFormatFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-neutral-200 bg-[#FAF9F6] px-3 py-2 text-sm text-[#000000] focus:border-[#9D7A26] focus:outline-none"
            >
              <option value="All">All formats</option>
              {ALL_FORMATS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as "All" | StockStatus);
                setPage(1);
              }}
              className="rounded-xl border border-neutral-200 bg-[#FAF9F6] px-3 py-2 text-sm text-[#000000] focus:border-[#9D7A26] focus:outline-none"
            >
              <option value="All">All statuses</option>
              <option value="In Stock">In Stock</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Critical">Critical</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-xs">
              <thead className="border-b border-neutral-100 bg-[#FAF9F6] text-[11px] font-medium text-neutral-500">
                <tr>
                  <th className="px-5 py-3.5 sm:px-6">Book Title</th>
                  <th className="px-3 py-3.5">Author</th>
                  <th className="px-3 py-3.5">Publisher</th>
                  <th className="px-3 py-3.5">Genre</th>
                  <th className="px-3 py-3.5">Format</th>
                  <th className="px-3 py-3.5 text-right">Unit Price</th>
                  <th className="px-3 py-3.5 text-right">Cost</th>
                  <th className="px-3 py-3.5 text-right">Qty</th>
                  <th className="px-3 py-3.5 text-right">ROP</th>
                  <th className="px-3 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right sm:px-6">View</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {pageItems.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="px-6 py-14 text-center text-sm text-neutral-400">
                      No books match your filters.
                    </td>
                  </tr>
                ) : (
                  pageItems.map((b) => {
                    const status = getStockStatus(b.availableQty, b.reorderLevel, b.safetyStock);
                    return (
                      <tr key={b.id} className="transition-colors hover:bg-[#FAF9F6]">
                        <td className="px-5 py-3.5 sm:px-6">
                          <p className="text-sm font-medium text-[#000000]">{b.title}</p>
                          <p className="font-mono text-[10px] text-neutral-400">{b.isbn}</p>
                        </td>
                        <td className="px-3 py-3.5 text-neutral-600">{b.author}</td>
                        <td className="px-3 py-3.5 text-neutral-600">{b.publisher}</td>
                        <td className="px-3 py-3.5 text-neutral-700">{b.genre}</td>
                        <td className="px-3 py-3.5">
                          <FormatBadge format={b.format} />
                        </td>
                        <td className="px-3 py-3.5 text-right font-mono font-medium text-[#000000]">
                          {formatCurrency(b.unitPrice)}
                        </td>
                        <td className="px-3 py-3.5 text-right font-mono text-neutral-500">
                          {formatCurrency(b.cost)}
                        </td>
                        <td className="px-3 py-3.5 text-right font-mono font-semibold text-[#000000]">
                          {b.availableQty}
                        </td>
                        <td className="px-3 py-3.5 text-right font-mono text-neutral-500">
                          {b.reorderLevel}
                        </td>
                        <td className="px-3 py-3.5">
                          <StockStatusPill status={status} />
                        </td>
                        <td className="px-5 py-3.5 text-right sm:px-6">
                          <button
                            type="button"
                            onClick={() => setViewBook(b)}
                            className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-[11px] font-medium text-neutral-700 hover:bg-[#FAF9F6]"
                          >
                            Details
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col items-center justify-between gap-3 border-t border-neutral-100 bg-[#FAF9F6] px-5 py-3 sm:flex-row sm:px-6">
            <p className="text-xs text-neutral-500">
              {filteredBooks.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}–
              {Math.min(safePage * PAGE_SIZE, filteredBooks.length)} of {filteredBooks.length}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-[#FAF9F6] disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Prev
              </button>
              <span className="text-xs text-neutral-600">
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-[#FAF9F6] disabled:opacity-40"
              >
                Next <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </section>

        <ImportSalesModal open={importOpen} onClose={() => setImportOpen(false)} />

        <Modal
          open={addOpen}
          onClose={() => setAddOpen(false)}
          title="Register book"
          description="Add a new title in Nigerian Naira (₦)."
          maxWidthClass="max-w-lg"
        >
          <form onSubmit={handleAddSubmit} className="space-y-4 text-sm">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-neutral-600">Title *</label>
                <input
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. Data Structures"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm focus:border-[#9D7A26] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-neutral-600">Author *</label>
                <input
                  required
                  value={formAuthor}
                  onChange={(e) => setFormAuthor(e.target.value)}
                  placeholder="Author name"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm focus:border-[#9D7A26] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-neutral-600">Publisher</label>
                <input
                  value={formPublisher}
                  onChange={(e) => setFormPublisher(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm focus:border-[#9D7A26] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-neutral-600">Genre</label>
                <select
                  value={formGenre}
                  onChange={(e) => setFormGenre(e.target.value as Genre)}
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm focus:border-[#9D7A26] focus:outline-none"
                >
                  {ALL_GENRES.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-neutral-600">Format</label>
                <select
                  value={formFormat}
                  onChange={(e) => setFormFormat(e.target.value as BookFormat)}
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm focus:border-[#9D7A26] focus:outline-none"
                >
                  {ALL_FORMATS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-neutral-600">Opening Qty</label>
                <input
                  type="number"
                  min={0}
                  value={formQty}
                  onChange={(e) => setFormQty(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm focus:border-[#9D7A26] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-neutral-600">Price (₦)</label>
                <input
                  type="number"
                  min={0}
                  value={formPrice}
                  onChange={(e) => setFormPrice(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm focus:border-[#9D7A26] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-neutral-600">Cost (₦)</label>
                <input
                  type="number"
                  min={0}
                  value={formCost}
                  onChange={(e) => setFormCost(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm focus:border-[#9D7A26] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-neutral-600">Safety Stock</label>
                <input
                  type="number"
                  min={1}
                  value={formSafety}
                  onChange={(e) => setFormSafety(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm focus:border-[#9D7A26] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-neutral-600">Lead Time (Days)</label>
                <input
                  type="number"
                  min={1}
                  value={formLead}
                  onChange={(e) => setFormLead(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm focus:border-[#9D7A26] focus:outline-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="rounded-xl border border-neutral-200 px-4 py-2 text-xs font-medium text-neutral-700 hover:bg-[#FAF9F6]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#9D7A26] px-4 py-2 text-xs font-medium text-white hover:bg-[#83651E]"
              >
                Save book
              </button>
            </div>
          </form>
        </Modal>

        <Modal
          open={Boolean(viewBook)}
          onClose={() => setViewBook(null)}
          title={viewBook?.title ?? "Book details"}
          description={viewBook ? `${viewBook.author} · ${viewBook.isbn}` : undefined}
          maxWidthClass="max-w-md"
        >
          {viewBook && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <FormatBadge format={viewBook.format} />
                <span className="rounded-md bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-600">
                  {viewBook.genre}
                </span>
                <StockStatusPill
                  status={getStockStatus(
                    viewBook.availableQty,
                    viewBook.reorderLevel,
                    viewBook.safetyStock
                  )}
                />
              </div>
              <dl className="grid grid-cols-2 gap-4 rounded-xl border border-neutral-200 bg-[#FAF9F6] p-4 text-xs">
                <div>
                  <dt className="text-neutral-500">Publisher</dt>
                  <dd className="mt-1 font-medium text-[#000000]">{viewBook.publisher}</dd>
                </div>
                <div>
                  <dt className="text-neutral-500">Lead Time</dt>
                  <dd className="mt-1 font-medium text-[#000000]">{viewBook.leadTimeDays} days</dd>
                </div>
                <div>
                  <dt className="text-neutral-500">Price / Cost</dt>
                  <dd className="mt-1 font-mono font-medium text-[#000000]">
                    {formatCurrency(viewBook.unitPrice)} / {formatCurrency(viewBook.cost)}
                  </dd>
                </div>
                <div>
                  <dt className="text-neutral-500">Stock / ROP</dt>
                  <dd className="mt-1 font-mono font-medium text-[#000000]">
                    {viewBook.availableQty} / {viewBook.reorderLevel} (SS {viewBook.safetyStock})
                  </dd>
                </div>
                <div>
                  <dt className="text-neutral-500">Total Sold</dt>
                  <dd className="mt-1 font-medium text-[#000000]">
                    {viewBook.totalSoldUnits} units ({viewBook.observationCount} orders)
                  </dd>
                </div>
                <div>
                  <dt className="text-neutral-500">Last Sale</dt>
                  <dd className="mt-1 font-medium text-[#000000]">
                    {formatDate(viewBook.lastOrderDate)}
                  </dd>
                </div>
              </dl>
            </div>
          )}
        </Modal>
      </div>
    </AccessGuard>
  );
}
