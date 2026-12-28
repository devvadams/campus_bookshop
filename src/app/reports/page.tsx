"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { Download, Printer } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useBookshop } from "@/context/BookshopContext";
import {
  downloadCSV,
  formatCompactAxis,
  formatCurrency,
  formatNumber,
} from "@/lib/utils";
import { AccessGuard } from "@/components/AccessGuard";

const PIE_COLORS = ["#9D7A26", "#000000", "#C9AA5B", "#737373"];

export default function ReportsPage() {
  const { sales, totalSalesRevenue, totalProfit, can } = useBookshop();
  const canExport = can("export_reports");

  const genreStats = useMemo(() => {
    const map = new Map<string, { genre: string; revenue: number; profit: number; units: number }>();
    for (const s of sales) {
      const cur = map.get(s.Genre) ?? { genre: s.Genre, revenue: 0, profit: 0, units: 0 };
      cur.revenue += s.Sales;
      cur.profit += s.Profit;
      cur.units += s.Quantity;
      map.set(s.Genre, cur);
    }
    return Array.from(map.values())
      .map((g) => ({
        ...g,
        revenue: Math.round(g.revenue),
        profit: Math.round(g.profit),
      }))
      .sort((a, b) => b.revenue - a.revenue);
  }, [sales]);

  const formatStats = useMemo(() => {
    const map = new Map<string, { name: string; value: number; units: number }>();
    for (const s of sales) {
      const cur = map.get(s.Format) ?? { name: s.Format, value: 0, units: 0 };
      cur.value += s.Sales;
      cur.units += s.Quantity;
      map.set(s.Format, cur);
    }
    return Array.from(map.values())
      .map((f) => ({ ...f, value: Math.round(f.value) }))
      .sort((a, b) => b.value - a.value);
  }, [sales]);

  const suitabilityAudit = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of sales) {
      counts.set(s.BookTitle, (counts.get(s.BookTitle) ?? 0) + 1);
    }
    let one = 0;
    let two = 0;
    let threePlus = 0;
    for (const c of counts.values()) {
      if (c === 1) one += 1;
      else if (c === 2) two += 1;
      else threePlus += 1;
    }
    return { uniqueBooks: counts.size, one, two, threePlus };
  }, [sales]);

  const handleExportReport = () => {
    downloadCSV(
      "FULAFIA_Genre_Report_NGN.csv",
      ["Genre", "UnitsSold", "Revenue_NGN", "Profit_NGN", "MarginPct"],
      genreStats.map((g) => [
        g.genre,
        g.units,
        g.revenue,
        g.profit,
        g.revenue > 0 ? ((g.profit / g.revenue) * 100).toFixed(2) : "0",
      ])
    );
  };

  return (
    <AccessGuard permission="view_reports" pageTitle="Reports">
      <div className="space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#000000] sm:text-3xl">
              Reports
            </h1>
            <p className="mt-1 text-sm text-neutral-500">
              Revenue {formatCurrency(totalSalesRevenue)} · Profit {formatCurrency(totalProfit)}
            </p>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3.5 py-2 text-xs font-medium text-neutral-700 hover:bg-[#FAF9F6]"
            >
              <Printer className="h-3.5 w-3.5" />
              Print
            </button>
            {canExport && (
              <button
                type="button"
                onClick={handleExportReport}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#9D7A26] px-4 py-2 text-xs font-medium text-white hover:bg-[#83651E]"
              >
                <Download className="h-3.5 w-3.5" />
                Export CSV
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <section className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6 xl:col-span-2">
            <h2 className="text-base font-semibold text-[#000000]">Revenue &amp; profit by genre</h2>
            <div className="mt-6 h-[290px] w-full sm:h-[310px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={genreStats} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E5" vertical={false} />
                  <XAxis
                    dataKey="genre"
                    tick={{ fill: "#404040", fontSize: 11 }}
                    axisLine={{ stroke: "#E2E8F0" }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "#737373", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    width={56}
                    tickFormatter={formatCompactAxis}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #E5E5E5",
                      fontSize: "12px",
                    }}
                    formatter={(v: unknown) => formatCurrency(Number(v ?? 0))}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  <Bar dataKey="revenue" name="Revenue" fill="#9D7A26" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="profit" name="Profit" fill="#000000" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
            <h2 className="text-base font-semibold text-[#000000]">Sales by format</h2>
            <div className="mt-5 h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={formatStats}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={56}
                    outerRadius={90}
                    paddingAngle={3}
                  >
                    {formatStats.map((entry, idx) => (
                      <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v: unknown) => formatCurrency(Number(v ?? 0))}
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #E5E5E5",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>

        <section className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-semibold text-[#000000]">Data coverage summary</h2>
              <p className="mt-0.5 text-xs text-neutral-500">
                {formatNumber(sales.length)} sales across {formatNumber(suitabilityAudit.uniqueBooks)} unique titles
              </p>
            </div>
            <Link
              href="/guide"
              className="text-xs font-medium text-[#9D7A26] hover:underline"
            >
              Read methodology guide
            </Link>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-[#FAF9F6] p-4">
              <p className="text-xs text-neutral-500">1 recorded sale</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-[#000000]">
                {suitabilityAudit.one}
              </p>
            </div>
            <div className="rounded-xl bg-[#FAF9F6] p-4">
              <p className="text-xs text-neutral-500">2 recorded sales</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-[#000000]">
                {suitabilityAudit.two}
              </p>
            </div>
            <div className="rounded-xl bg-[#FAF9F6] p-4">
              <p className="text-xs text-neutral-500">3+ recorded sales</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-[#000000]">
                {suitabilityAudit.threePlus}
              </p>
            </div>
          </div>
        </section>
      </div>
    </AccessGuard>
  );
}
