"use client";

import React, { useMemo, useState } from "react";
import { Minus, Plus, Search, Trash2 } from "lucide-react";
import { useBookshop } from "@/context/BookshopContext";
import { cn, formatCurrency } from "@/lib/utils";
import { FormatBadge } from "@/components/ui/Badge";
import { AccessGuard } from "@/components/AccessGuard";

export default function PosPage() {
  const { books, completeSale } = useBookshop();
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<Array<{ bookId: string; quantity: number }>>([]);
  const [note, setNote] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastOrderId, setLastOrderId] = useState<string | null>(null);

  const availableBooks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return books
      .filter((b) => {
        if (!q) return true;
        return (
          b.title.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q) ||
          b.genre.toLowerCase().includes(q)
        );
      })
      .slice(0, 24);
  }, [books, search]);

  const bookMap = useMemo(() => new Map(books.map((b) => [b.id, b])), [books]);

  const addToCart = (bookId: string) => {
    setErrorMsg(null);
    setLastOrderId(null);
    const book = bookMap.get(bookId);
    if (!book || book.availableQty <= 0) return;

    setCart((prev) => {
      const existing = prev.find((i) => i.bookId === bookId);
      if (existing) {
        if (existing.quantity >= book.availableQty) {
          setErrorMsg(`Only ${book.availableQty} available for ${book.title}.`);
          return prev;
        }
        return prev.map((i) =>
          i.bookId === bookId ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { bookId, quantity: 1 }];
    });
  };

  const updateCartQty = (bookId: string, delta: number) => {
    setErrorMsg(null);
    const book = bookMap.get(bookId);
    if (!book) return;

    setCart((prev) =>
      prev
        .map((i) => {
          if (i.bookId !== bookId) return i;
          const next = i.quantity + delta;
          if (next > book.availableQty) {
            setErrorMsg(`Only ${book.availableQty} available for ${book.title}.`);
            return i;
          }
          return { ...i, quantity: next };
        })
        .filter((i) => i.quantity > 0)
    );
  };

  const subtotal = cart.reduce((sum, item) => {
    const b = bookMap.get(item.bookId);
    return sum + (b ? b.unitPrice * item.quantity : 0);
  }, 0);

  const totalUnits = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleCheckout = () => {
    setErrorMsg(null);
    const res = completeSale(cart, note);
    if (!res.ok) {
      setErrorMsg(res.error ?? "Unable to complete sale.");
      return;
    }
    setLastOrderId(res.orderId ?? null);
    setCart([]);
    setNote("");
  };

  return (
    <AccessGuard permission="use_pos" pageTitle="Point of Sale">
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#0F172A] sm:text-3xl">
            Point of Sale
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Select books to record a sale. Inventory updates automatically in Naira (₦).
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <section className="space-y-4 xl:col-span-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, author, or genre..."
                className="w-full rounded-2xl border border-slate-200/90 bg-white py-3 pl-10 pr-4 text-sm text-[#0F172A] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {availableBooks.map((book) => {
                const outOfStock = book.availableQty <= 0;
                return (
                  <div
                    key={book.id}
                    className={cn(
                      "flex flex-col justify-between rounded-2xl border bg-white p-4 transition-colors",
                      outOfStock
                        ? "border-slate-200 opacity-55"
                        : "border-slate-200/90 hover:border-indigo-300"
                    )}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-medium text-[#0F172A]">{book.title}</p>
                        <span className="font-mono text-xs font-semibold text-[#4F46E5]">
                          {formatCurrency(book.unitPrice)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {book.author} · {book.genre}
                      </p>
                      <div className="mt-3 flex items-center justify-between gap-2">
                        <FormatBadge format={book.format} />
                        <span
                          className={cn(
                            "text-[11px] font-medium",
                            outOfStock
                              ? "text-rose-600"
                              : book.availableQty < book.reorderLevel
                              ? "text-amber-700"
                              : "text-emerald-700"
                          )}
                        >
                          {outOfStock ? "Out of stock" : `${book.availableQty} left`}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={outOfStock}
                      onClick={() => addToCart(book.id)}
                      className="mt-4 inline-flex w-full items-center justify-center gap-1 rounded-xl bg-slate-900 py-2 text-xs font-medium text-white transition-colors hover:bg-[#4F46E5] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          <aside className="h-fit rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 xl:sticky xl:top-24">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-base font-semibold text-[#0F172A]">Order summary</h2>
              <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-[#4F46E5]">
                {totalUnits} item{totalUnits === 1 ? "" : "s"}
              </span>
            </div>

            {lastOrderId && (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-800">
                Sale <span className="font-mono font-semibold">{lastOrderId}</span> saved and stock updated.
              </div>
            )}

            {errorMsg && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
                {errorMsg}
              </div>
            )}

            <div className="mt-4 space-y-2.5">
              {cart.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-xs text-slate-400">
                  Add books from the catalog to begin.
                </div>
              ) : (
                cart.map((item) => {
                  const b = bookMap.get(item.bookId);
                  if (!b) return null;
                  return (
                    <div
                      key={item.bookId}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/60 p-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-[#0F172A]">{b.title}</p>
                        <p className="text-[11px] text-slate-500">
                          {formatCurrency(b.unitPrice)} × {item.quantity}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.bookId, -1)}
                          className="rounded-lg border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-100"
                          aria-label="Decrease"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-6 text-center font-mono text-xs font-medium">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.bookId, 1)}
                          className="rounded-lg border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-100"
                          aria-label="Increase"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setCart((prev) => prev.filter((i) => i.bookId !== item.bookId))
                          }
                          className="ml-1 rounded-lg p-1 text-rose-500 hover:bg-rose-50"
                          aria-label="Remove"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Customer or department note (optional)"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs focus:border-[#4F46E5] focus:bg-white focus:outline-none"
              />
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">Total</span>
                <span className="font-mono text-xl font-semibold text-[#0F172A]">
                  {formatCurrency(subtotal)}
                </span>
              </div>
              <button
                type="button"
                disabled={cart.length === 0}
                onClick={handleCheckout}
                className="w-full rounded-xl bg-[#4F46E5] py-3 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Complete sale
              </button>
            </div>
          </aside>
        </div>
      </div>
    </AccessGuard>
  );
}
