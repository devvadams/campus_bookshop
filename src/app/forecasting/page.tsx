"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Play } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useBookshop } from "@/context/BookshopContext";
import { runForecastComparison } from "@/lib/forecasting";
import { ALL_GENRES, type ForecastResultPayload } from "@/lib/types";
import { cn, formatNumber } from "@/lib/utils";
import { AccessGuard } from "@/components/AccessGuard";

interface SeriesOption {
  key: string;
  label: string;
  type: "aggregate" | "genre" | "book";
  badge: string;
}

export default function DemandForecastingPage() {
  const { sales, books, pushToast } = useBookshop();

  const seriesOptions = useMemo(() => {
    const agg: SeriesOption[] = [
      {
        key: "ALL",
        label: "All Books (Store-Wide)",
        type: "aggregate",
        badge: `${sales.length} sales`,
      },
    ];

    const genreOpts: SeriesOption[] = ALL_GENRES.map((g) => {
      const count = sales.filter((s) => s.Genre === g).length;
      return {
        key: g,
        label: g,
        type: "genre",
        badge: `${count} sales`,
      };
    });

    const featuredTitles = ["Book_367", "Book_4781", "Book_2303", "Book_1480", "Book_64"];
    const topTitles = books.slice(0, 20).map((b) => b.title);
    const uniqueTitles = Array.from(new Set([...featuredTitles, ...topTitles]));

    const bookOpts: SeriesOption[] = uniqueTitles
      .map((title) => {
        const count = sales.filter((s) => s.BookTitle === title).length;
        return {
          key: title,
          label: `${title} (${count} obs.)`,
          type: "book" as const,
          badge: `${count} obs.`,
        };
      })
      .filter((o) => sales.some((s) => s.BookTitle === o.key));

    return { agg, genreOpts, bookOpts, all: [...agg, ...genreOpts, ...bookOpts] };
  }, [sales, books]);

  const [selectedKey, setSelectedKey] = useState<string>("ALL");
  const [horizonWeeks, setHorizonWeeks] = useState<4 | 8 | 12>(8);
  const [isRunning, setIsRunning] = useState(false);

  const [activeResult, setActiveResult] = useState<ForecastResultPayload>(() =>
    runForecastComparison({
      records: sales,
      seriesKey: "ALL",
      seriesLabel: "All Books (Store-Wide)",
      seriesType: "aggregate",
      horizonWeeks: 8,
    })
  );

  const [visibleSeries, setVisibleSeries] = useState({
    actual: true,
    sma: true,
    wma: true,
    lr: true,
  });

  const handleRunForecast = (overrideKey?: string, overrideHorizon?: 4 | 8 | 12) => {
    const key = overrideKey ?? selectedKey;
    const h = overrideHorizon ?? horizonWeeks;
    const option = seriesOptions.all.find((o) => o.key === key) ?? seriesOptions.agg[0];

    setIsRunning(true);
    setTimeout(() => {
      const result = runForecastComparison({
        records: sales,
        seriesKey: option.key,
        seriesLabel: option.label,
        seriesType: option.type,
        horizonWeeks: h,
      });
      setActiveResult(result);
      setIsRunning(false);
      pushToast({
        type: result.suitability === "insufficient" ? "info" : "success",
        title: `Forecast updated (${h} weeks)`,
        description: `Best model: ${result.bestModel}`,
      });
    }, 240);
  };

  const forecastStartLabel = useMemo(
    () => activeResult.chartData.find((p) => p.split === "forecast")?.period,
    [activeResult]
  );

  const testStartLabel = useMemo(
    () => activeResult.chartData.find((p) => p.split === "test")?.period,
    [activeResult]
  );

  const errorChartData = useMemo(
    () =>
      activeResult.metrics.map((m) => ({
        model: m.shortName,
        MAE: m.mae,
        RMSE: m.rmse,
      })),
    [activeResult]
  );

  const bestMetric = activeResult.metrics.find((m) => m.isBest) ?? activeResult.metrics[0];

  return (
    <AccessGuard permission="view_forecasting" pageTitle="Demand Forecasting">
      <div className="space-y-8">
        {/* Clean Header */}
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#000000] sm:text-3xl">
              Demand Forecasting
            </h1>
            <p className="mt-1 text-sm text-neutral-500">
              Compare SMA, WMA, and Linear Regression on weekly sales demand.
            </p>
          </div>
          <Link
            href="/guide#forecasting"
            className="text-xs font-medium text-neutral-500 underline-offset-4 hover:text-[#9D7A26] hover:underline"
          >
            How models are evaluated
          </Link>
        </div>

        {/* Control Bar */}
        <section className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
            <div className="md:col-span-5">
              <label
                htmlFor="forecast-series"
                className="mb-1.5 block text-xs font-medium text-neutral-500"
              >
                Book or series
              </label>
              <select
                id="forecast-series"
                value={selectedKey}
                onChange={(e) => setSelectedKey(e.target.value)}
                className="w-full rounded-xl border border-neutral-200 bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-medium text-[#000000] focus:border-[#9D7A26] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9D7A26]/20"
              >
                <optgroup label="Aggregate">
                  {seriesOptions.agg.map((o) => (
                    <option key={o.key} value={o.key}>
                      {o.label} — {o.badge}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="By Genre">
                  {seriesOptions.genreOpts.map((o) => (
                    <option key={o.key} value={o.key}>
                      {o.label} — {o.badge}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Individual Books">
                  {seriesOptions.bookOpts.map((o) => (
                    <option key={o.key} value={o.key}>
                      {o.label}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>

            <div className="md:col-span-4">
              <span className="mb-1.5 block text-xs font-medium text-neutral-500">
                Horizon
              </span>
              <div className="grid grid-cols-3 rounded-xl border border-neutral-200 bg-[#FAF9F6] p-1">
                {([4, 8, 12] as const).map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setHorizonWeeks(w)}
                    className={cn(
                      "rounded-lg py-1.5 text-xs font-medium transition-colors",
                      horizonWeeks === w
                        ? "bg-white text-[#9D7A26] shadow-xs"
                        : "text-neutral-600 hover:text-[#000000]"
                    )}
                  >
                    {w} Weeks
                  </button>
                ))}
              </div>
            </div>

            <div className="md:col-span-3">
              <button
                type="button"
                disabled={isRunning}
                onClick={() => handleRunForecast()}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#9D7A26] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#83651E] disabled:opacity-60"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                {isRunning ? "Running..." : "Run Forecast"}
              </button>
            </div>
          </div>

          {/* Quick select */}
          <div className="mt-4 flex flex-wrap items-center gap-2 pt-3 text-xs">
            <span className="text-neutral-400">Quick:</span>
            {["ALL", "Non-Fiction", "Book_367", "Book_4781", "Book_2303"].map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setSelectedKey(key);
                  handleRunForecast(key, horizonWeeks);
                }}
                className={cn(
                  "rounded-full border px-3 py-1 font-medium transition-colors",
                  activeResult.seriesKey === key
                    ? "border-[#E2D4AE] bg-[#F7F3E8] text-[#9D7A26]"
                    : "border-neutral-200 bg-white text-neutral-600 hover:bg-[#FAF9F6]"
                )}
              >
                {key === "ALL" ? "Store-Wide" : key}
              </button>
            ))}
          </div>
        </section>

        {/* Quiet Suitability Banner */}
        <div
          className={cn(
            "flex flex-col justify-between gap-3 rounded-2xl border px-5 py-3.5 text-sm sm:flex-row sm:items-center",
            activeResult.suitability === "insufficient" &&
              "border-[#E2D4AE] bg-[#F7F3E8] text-black",
            activeResult.suitability === "limited" &&
              "border-sky-200 bg-sky-50/70 text-sky-900",
            activeResult.suitability === "suitable" &&
              "border-[#E2D4AE] bg-[#F7F3E8]/70 text-black"
          )}
        >
          <p className="text-xs leading-relaxed sm:text-[13px]">
            <span className="font-semibold">
              {activeResult.suitability === "insufficient"
                ? "Insufficient history: "
                : activeResult.suitability === "limited"
                ? "Limited history: "
                : "Data ready: "}
            </span>
            {activeResult.suitabilityMessage}
          </p>
          {activeResult.suitability === "insufficient" && (
            <button
              type="button"
              onClick={() => {
                setSelectedKey("ALL");
                handleRunForecast("ALL", horizonWeeks);
              }}
              className="shrink-0 rounded-lg border border-[#9D7A26] bg-white px-3 py-1.5 text-xs font-medium text-[#9D7A26] hover:bg-[#EFE6CF]"
            >
              Use Store-Wide
            </button>
          )}
        </div>

        {/* Multi-line Chart */}
        <section className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-base font-semibold text-[#000000]">
                {activeResult.seriesLabel}
              </h2>
              <p className="mt-0.5 text-xs text-neutral-500">
                Train {activeResult.trainSize}w · Test {activeResult.testSize}w · Forecast{" "}
                {activeResult.horizonWeeks}w (*)
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { key: "actual", label: "Historical", color: "bg-[#000000]" },
                  { key: "sma", label: "SMA", color: "bg-[#9D7A26]" },
                  { key: "wma", label: "WMA", color: "bg-black" },
                  { key: "lr", label: "Linear Regression", color: "bg-neutral-500" },
                ] as const
              ).map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() =>
                    setVisibleSeries((prev) => ({ ...prev, [s.key]: !prev[s.key] }))
                  }
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-opacity",
                    visibleSeries[s.key]
                      ? "border-neutral-200 bg-white text-[#000000]"
                      : "border-neutral-200 bg-[#FAF9F6] text-neutral-400 opacity-60"
                  )}
                >
                  <span className={cn("h-2 w-2 rounded-full", s.color)} />
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 h-[300px] w-full sm:h-[360px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={activeResult.chartData}
                margin={{ top: 14, right: 16, left: -10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E5" vertical={false} />
                <XAxis
                  dataKey="period"
                  tick={{ fill: "#737373", fontSize: 11 }}
                  tickLine={false}
                  axisLine={{ stroke: "#E2E8F0" }}
                  minTickGap={18}
                />
                <YAxis
                  tick={{ fill: "#737373", fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #E5E5E5",
                    boxShadow: "0 8px 20px -6px rgb(15 23 42 / 0.12)",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                {testStartLabel && (
                  <ReferenceLine
                    x={testStartLabel}
                    stroke="#A3A3A3"
                    strokeDasharray="4 4"
                    label={{ value: "Test", position: "top", fill: "#737373", fontSize: 10 }}
                  />
                )}
                {forecastStartLabel && (
                  <ReferenceLine
                    x={forecastStartLabel}
                    stroke="#9D7A26"
                    strokeDasharray="5 4"
                    label={{
                      value: "Forecast",
                      position: "top",
                      fill: "#9D7A26",
                      fontSize: 10,
                      fontWeight: 600,
                    }}
                  />
                )}

                {visibleSeries.actual && (
                  <Line
                    type="monotone"
                    dataKey="actual"
                    name="Historical"
                    stroke="#000000"
                    strokeWidth={2.2}
                    dot={{ r: 2.5, fill: "#000000" }}
                    activeDot={{ r: 5 }}
                    connectNulls={false}
                  />
                )}
                {visibleSeries.sma && (
                  <Line
                    type="monotone"
                    dataKey="sma"
                    name="SMA"
                    stroke="#9D7A26"
                    strokeWidth={2}
                    strokeDasharray="6 3"
                    dot={false}
                    connectNulls
                  />
                )}
                {visibleSeries.wma && (
                  <Line
                    type="monotone"
                    dataKey="wma"
                    name="WMA"
                    stroke="#000000"
                    strokeWidth={2}
                    strokeDasharray="3 3"
                    dot={false}
                    connectNulls
                  />
                )}
                {visibleSeries.lr && (
                  <Line
                    type="monotone"
                    dataKey="lr"
                    name="Linear Regression"
                    stroke="#737373"
                    strokeWidth={2}
                    dot={false}
                    connectNulls
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Evaluation Table + Error Chart */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white xl:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-base font-semibold text-[#000000]">Model comparison</h2>
                <p className="text-xs text-neutral-500">Lower error is better</p>
              </div>
              <span className="rounded-full bg-[#F7F3E8] px-3 py-1 text-xs font-medium text-[#9D7A26]">
                Best: {bestMetric.model}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[580px] text-left text-sm">
                <thead className="border-b border-neutral-100 bg-[#FAF9F6] text-xs font-medium text-neutral-500">
                  <tr>
                    <th className="px-5 py-3 sm:px-6">Model</th>
                    <th className="px-4 py-3 text-right">MAE</th>
                    <th className="px-4 py-3 text-right">MSE</th>
                    <th className="px-4 py-3 text-right">RMSE</th>
                    <th className="px-4 py-3 text-right">R²</th>
                    <th className="px-5 py-3 text-right sm:px-6">
                      {activeResult.horizonWeeks}W Forecast
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {activeResult.metrics.map((m) => (
                    <tr
                      key={m.model}
                      className={cn(m.isBest ? "bg-[#F7F3E8]/50" : "hover:bg-[#FAF9F6]")}
                    >
                      <td className="px-5 py-4 sm:px-6">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-[#000000]">{m.model}</span>
                          {m.isBest && (
                            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-[#83651E]">
                              Best Model
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4 text-right font-mono text-xs text-neutral-700">
                        {m.mae.toFixed(3)}
                      </td>
                      <td className="px-4 py-4 text-right font-mono text-xs text-neutral-500">
                        {m.mse.toFixed(3)}
                      </td>
                      <td
                        className={cn(
                          "px-4 py-4 text-right font-mono text-xs font-semibold",
                          m.isBest ? "text-[#9D7A26]" : "text-[#000000]"
                        )}
                      >
                        {m.rmse.toFixed(3)}
                      </td>
                      <td className="px-4 py-4 text-right font-mono text-xs text-neutral-500">
                        {m.r2 === null ? "—" : m.r2.toFixed(4)}
                      </td>
                      <td className="px-5 py-4 text-right sm:px-6">
                        <p className="font-mono text-xs font-semibold text-[#000000]">
                          {formatNumber(Math.round(m.forecastSum))} units
                        </p>
                        <p className="text-[11px] text-neutral-400">
                          {m.avgWeeklyForecast.toFixed(1)}/wk
                        </p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
            <h2 className="text-base font-semibold text-[#000000]">Error comparison</h2>
            <p className="mt-0.5 text-xs text-neutral-500">MAE &amp; RMSE in book units</p>
            <div className="mt-5 h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={errorChartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E5" vertical={false} />
                  <XAxis
                    dataKey="model"
                    tick={{ fill: "#404040", fontSize: 12 }}
                    axisLine={{ stroke: "#E2E8F0" }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "#737373", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #E5E5E5",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  <Bar dataKey="MAE" fill="#9D7A26" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="RMSE" fill="#000000" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
      </div>
    </AccessGuard>
  );
}
