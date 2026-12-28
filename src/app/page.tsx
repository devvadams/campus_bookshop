"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Banknote,
  BookOpen,
  Package,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useBookshop } from "@/context/BookshopContext";
import { runForecastComparison } from "@/lib/forecasting";
import {
  cn,
  formatCompactAxis,
  formatCurrency,
  formatDate,
  formatNumber,
  formatShortWeek,
  getMondayISO,
} from "@/lib/utils";
import { KpiCard } from "@/components/ui/KpiCard";
import { FormatBadge } from "@/components/ui/Badge";

type TrendRange = "12w" | "26w" | "monthly";

export default function ExecutiveDashboardPage() {
  const {
    books,
    sales,
    can,
    totalAvailableStock,
    totalSalesRevenue,
    totalProfit,
    urgentRestockCount,
    lowStockBooks,
  } = useBookshop();

  const [trendRange, setTrendRange] = useState<TrendRange>("26w");

  const trendData = useMemo(() => {
    if (trendRange === "monthly") {
      const buckets = new Map<string, { revenue: number; units: number }>();
      for (const s of sales) {
        const key = s.OrderDate.slice(0, 7);
        const cur = buckets.get(key) ?? { revenue: 0, units: 0 };
        cur.revenue += s.Sales;
        cur.units += s.Quantity;
        buckets.set(key, cur);
      }
      return Array.from(buckets.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .slice(-18)
        .map(([month, v]) => {
          const d = new Date(`${month}-01T00:00:00Z`);
          return {
            label: d.toLocaleDateString("en-GB", {
              month: "short",
              year: "2-digit",
              timeZone: "UTC",
            }),
            revenue: Math.round(v.revenue),
            units: v.units,
          };
        });
    }

    const weekBuckets = new Map<string, { revenue: number; units: number }>();
    for (const s of sales) {
      const wk = getMondayISO(s.OrderDate);
      const cur = weekBuckets.get(wk) ?? { revenue: 0, units: 0 };
      cur.revenue += s.Sales;
      cur.units += s.Quantity;
      weekBuckets.set(wk, cur);
    }
    const sorted = Array.from(weekBuckets.entries()).sort(([a], [b]) => a.localeCompare(b));
    const sliced = trendRange === "12w" ? sorted.slice(-12) : sorted.slice(-26);
    return sliced.map(([wk, v]) => ({
      label: formatShortWeek(wk),
      revenue: Math.round(v.revenue),
      units: v.units,
    }));
  }, [sales, trendRange]);

  const bestSellingBooks = useMemo(
    () => [...books].sort((a, b) => b.totalSoldUnits - a.totalSoldUnits).slice(0, 6),
    [books]
  );

  const recentSales = useMemo(() => sales.slice(0, 8), [sales]);

  const aggregateForecast = useMemo(
    () =>
      runForecastComparison({
        records: sales,
        seriesKey: "ALL",
        seriesLabel: "All Books",
        seriesType: "aggregate",
        horizonWeeks: 4,
      }),
    [sales]
  );

  const profitMarginPct = totalSalesRevenue > 0 ? (totalProfit / totalSalesRevenue) * 100 : 0;

  return (
    <div className="space-y-8">
      {/* Clean Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#000000] sm:text-3xl">
            Overview
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            {formatNumber(sales.length)} sales across {formatNumber(books.length)} registered titles
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {can("view_forecasting") && (
            <Link
              href="/forecasting"
              className="rounded-xl border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-[#000000] transition-colors hover:bg-[#FAF9F6]"
            >
              Forecasting
            </Link>
          )}
          {can("view_restocking") && (
            <Link
              href="/restocking"
              className="rounded-xl bg-[#9D7A26] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#83651E]"
            >
              Review restocks
            </Link>
          )}
          {!can("view_restocking") && can("use_pos") && (
            <Link
              href="/pos"
              className="rounded-xl bg-[#9D7A26] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#83651E]"
            >
              New sale
            </Link>
          )}
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Registered Books"
          value={formatNumber(books.length)}
          subtitle="60 publishers"
          icon={BookOpen}
          accent="indigo"
        />
        <KpiCard
          title="Available Stock"
          value={formatNumber(totalAvailableStock)}
          delta={`${books.length - lowStockBooks.length} healthy`}
          deltaType="positive"
          icon={Package}
          accent="emerald"
        />
        <KpiCard
          title="Sales Revenue"
          value={formatCurrency(totalSalesRevenue, true)}
          delta={`${profitMarginPct.toFixed(1)}% margin`}
          deltaType="positive"
          subtitle={formatCurrency(totalProfit, true)}
          icon={Banknote}
          accent="indigo"
        />
        <KpiCard
          title="Urgent Restocks"
          value={formatNumber(urgentRestockCount)}
          delta={`${lowStockBooks.length} below ROP`}
          deltaType="negative"
          icon={AlertTriangle}
          accent="rose"
        />
      </div>

      {/* Chart + Best Sellers */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6 xl:col-span-2">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-semibold text-[#000000]">
                {trendRange === "monthly" ? "Monthly sales" : "Weekly sales"}
              </h2>
              <p className="mt-0.5 text-xs text-neutral-500">Revenue in Nigerian Naira (₦)</p>
            </div>
            <div className="inline-flex w-fit rounded-xl border border-neutral-200 bg-[#FAF9F6] p-1">
              {(
                [
                  { id: "12w", label: "12W" },
                  { id: "26w", label: "26W" },
                  { id: "monthly", label: "Monthly" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTrendRange(tab.id)}
                  className={cn(
                    "rounded-lg px-3 py-1 text-xs font-medium transition-colors",
                    trendRange === tab.id
                      ? "bg-white text-[#9D7A26] shadow-xs"
                      : "text-neutral-500 hover:text-[#000000]"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 h-[280px] w-full sm:h-[310px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="goldRevenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#9D7A26" stopOpacity={0.16} />
                    <stop offset="95%" stopColor="#9D7A26" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E5" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#737373", fontSize: 11 }}
                  tickLine={false}
                  axisLine={{ stroke: "#E2E8F0" }}
                  minTickGap={20}
                />
                <YAxis
                  tick={{ fill: "#737373", fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  width={56}
                  tickFormatter={formatCompactAxis}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #E5E5E5",
                    boxShadow: "0 8px 20px -6px rgb(15 23 42 / 0.12)",
                    fontSize: "12px",
                  }}
                  formatter={(value: unknown, name: unknown) => {
                    const num = Number(value ?? 0);
                    if (name === "revenue") return [formatCurrency(num), "Revenue"];
                    return [formatNumber(num), "Units"];
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#9D7A26"
                  strokeWidth={2}
                  fill="url(#goldRevenueGrad)"
                  activeDot={{ r: 4, fill: "#9D7A26", stroke: "#FFFFFF", strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="flex flex-col rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#000000]">Best sellers</h2>
            <Link
              href="/books"
              className="text-xs font-medium text-[#9D7A26] hover:text-[#83651E]"
            >
              See all
            </Link>
          </div>

          <div className="mt-5 flex-1 divide-y divide-neutral-100">
            {bestSellingBooks.map((book) => (
              <div
                key={book.id}
                className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[#000000]">{book.title}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                    <span>{book.genre}</span>
                    <FormatBadge format={book.format} />
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm font-semibold tabular-nums text-[#000000]">
                    {book.totalSoldUnits} sold
                  </p>
                  <p className="text-[11px] tabular-nums text-neutral-500">
                    {formatCurrency(book.totalRevenue, true)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Quiet Forecast Summary Strip */}
      {can("view_forecasting") && (
        <section className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div>
              <p className="text-xs font-medium text-neutral-500">Weekly forecast benchmark</p>
              <p className="mt-1 text-base font-semibold text-[#000000]">
                Best model:{" "}
                <span className="text-[#9D7A26]">{aggregateForecast.bestModel}</span>
              </p>
            </div>
            <div className="grid grid-cols-3 gap-3 sm:gap-4">
              {aggregateForecast.metrics.map((m) => (
                <div
                  key={m.model}
                  className={cn(
                    "rounded-xl border px-3.5 py-2.5 sm:px-4",
                    m.isBest
                      ? "border-[#E2D4AE] bg-[#F7F3E8]/60"
                      : "border-neutral-200 bg-[#FAF9F6]"
                  )}
                >
                  <p className="text-[11px] font-medium text-neutral-500">{m.shortName}</p>
                  <p className="mt-0.5 text-sm font-semibold tabular-nums text-[#000000]">
                    {m.rmse.toFixed(2)} <span className="text-[11px] font-normal text-neutral-400">RMSE</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Recent Transactions */}
      <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
        <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4 sm:px-6">
          <h2 className="text-base font-semibold text-[#000000]">Recent sales</h2>
          {can("use_pos") && (
            <Link
              href="/pos"
              className="text-xs font-medium text-[#9D7A26] hover:text-[#83651E]"
            >
              Open POS
            </Link>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] text-left text-sm">
            <thead className="border-b border-neutral-100 bg-[#FAF9F6] text-xs font-medium text-neutral-500">
              <tr>
                <th className="px-5 py-3 sm:px-6">Order ID</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Book Title</th>
                <th className="px-4 py-3">Genre</th>
                <th className="px-4 py-3">Format</th>
                <th className="px-4 py-3 text-right">Qty</th>
                <th className="px-4 py-3 text-right">Sales</th>
                <th className="px-5 py-3 text-right sm:px-6">Profit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {recentSales.map((tx) => (
                <tr key={tx.OrderID} className="transition-colors hover:bg-[#FAF9F6]">
                  <td className="px-5 py-3.5 font-mono text-xs text-neutral-600 sm:px-6">
                    {tx.OrderID}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-neutral-500">
                    {formatDate(tx.OrderDate)}
                  </td>
                  <td className="px-4 py-3.5 font-medium text-[#000000]">{tx.BookTitle}</td>
                  <td className="px-4 py-3.5 text-xs text-neutral-600">{tx.Genre}</td>
                  <td className="px-4 py-3.5">
                    <FormatBadge format={tx.Format} />
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-xs text-neutral-700">
                    {tx.Quantity}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-xs font-medium text-[#000000]">
                    {formatCurrency(tx.Sales)}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono text-xs font-medium text-[#9D7A26] sm:px-6">
                    {formatCurrency(tx.Profit)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
