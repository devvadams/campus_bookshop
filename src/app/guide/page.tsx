"use client";

import React from "react";
import Link from "next/link";
import { ROLE_SUMMARY } from "@/lib/rbac";
import type { UserRole } from "@/lib/types";
import { USD_TO_NGN } from "@/lib/utils";

const ROLES: UserRole[] = [
  "System Administrator",
  "Bookshop Manager",
  "Inventory Officer",
  "Sales Officer",
];

export default function ProjectGuidePage() {
  return (
    <div className="mx-auto max-w-4xl space-y-10 pb-10">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-[#000000] sm:text-3xl">
          Project Guide
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-neutral-600">
          A concise walkthrough of how the FULAFIA Campus Bookshop system works, how demand
          forecasting and restocking are computed, how staff roles behave, and how currency values
          are converted.
        </p>
      </header>

      {/* Quick navigation */}
      <nav className="flex flex-wrap gap-2 text-xs">
        {[
          { label: "Dataset & Currency", href: "#dataset" },
          { label: "Forecasting Models", href: "#forecasting" },
          { label: "Restocking Math", href: "#restocking" },
          { label: "User Roles", href: "#roles" },
          { label: "Core Workflows", href: "#workflows" },
        ].map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 font-medium text-neutral-600 transition-colors hover:border-[#E2D4AE] hover:text-[#9D7A26]"
          >
            {item.label}
          </a>
        ))}
      </nav>

      {/* Dataset & Currency */}
      <section
        id="dataset"
        className="scroll-mt-24 rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8"
      >
        <h2 className="text-lg font-semibold text-[#000000]">Dataset &amp; Naira Conversion</h2>
        <div className="mt-4 space-y-3 text-sm leading-relaxed text-neutral-600">
          <p>
            The application loads all <strong>700 historical sales transactions</strong> from{" "}
            <code className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs text-neutral-800">
              dataset/Bookstore_Sales_Nigeria.xlsx
            </code>
            , spanning 2020 to 2024 across <strong>652 unique book titles</strong>,{" "}
            <strong>60 publishers</strong>, 8 genres, and 4 formats (Paperback, Hardcover, eBook,
            Audiobook).
          </p>
          <p>
            Original dataset prices are scaled into <strong>Nigerian Naira (₦ / NGN)</strong> using
            a fixed demonstration rate of{" "}
            <code className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs text-neutral-800">
              1 USD = ₦{USD_TO_NGN.toLocaleString()}
            </code>
            . When importing new files on the{" "}
            <Link href="/import" className="font-medium text-[#9D7A26] hover:underline">
              Data Import
            </Link>{" "}
            page, you can keep amounts as NGN or automatically convert USD values using the same
            rate.
          </p>
          <p className="text-xs text-neutral-500">
            Note: Stock-on-hand quantities, safety stock, and supplier lead times are operational
            fields configured separately from the sales history file. Geographical columns in the
            spreadsheet are simulated Nigerian localisations.
          </p>
        </div>
      </section>

      {/* Forecasting */}
      <section
        id="forecasting"
        className="scroll-mt-24 rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8"
      >
        <h2 className="text-lg font-semibold text-[#000000]">Demand Forecasting Models</h2>
        <p className="mt-2 text-sm text-neutral-600">
          Sales are aggregated into continuous chronological weekly buckets (zero-filling quiet
          weeks) and split strictly chronologically into training and held-out test sets so no
          future observations leak into training.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl bg-[#FAF9F6] p-4">
            <h3 className="text-sm font-semibold text-[#000000]">Simple Moving Average</h3>
            <p className="mt-2 font-mono text-xs text-[#9D7A26]">SMA = Σ(Dᵢ) / n (n = 4)</p>
            <p className="mt-2 text-xs leading-relaxed text-neutral-600">
              Equal-weighted average of the trailing 4 weeks. Smooths short-term spikes reliably.
            </p>
          </div>
          <div className="rounded-xl bg-[#FAF9F6] p-4">
            <h3 className="text-sm font-semibold text-[#000000]">Weighted Moving Average</h3>
            <p className="mt-2 font-mono text-xs text-[#9D7A26]">WMA = Σ(wᵢ·Dᵢ) / Σwᵢ</p>
            <p className="mt-2 text-xs leading-relaxed text-neutral-600">
              Uses weights <code className="font-mono">[1, 2, 3, 4]</code> to react faster to
              recent shifts in weekly demand.
            </p>
          </div>
          <div className="rounded-xl bg-[#FAF9F6] p-4">
            <h3 className="text-sm font-semibold text-[#000000]">Linear Regression</h3>
            <p className="mt-2 font-mono text-xs text-[#9D7A26]">D̂ = β₀ + β₁t</p>
            <p className="mt-2 text-xs leading-relaxed text-neutral-600">
              Ordinary least squares line fitted against week index <em>t</em> to capture linear
              growth or decline.
            </p>
          </div>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[500px] text-left text-xs">
            <thead className="border-b border-neutral-200 text-neutral-500">
              <tr>
                <th className="py-2 pr-4 font-medium">Metric</th>
                <th className="py-2 pr-4 font-medium">Meaning</th>
                <th className="py-2 font-medium">Goal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-neutral-600">
              <tr>
                <td className="py-2.5 pr-4 font-mono font-semibold text-[#000000]">MAE</td>
                <td className="py-2.5 pr-4">Average absolute miss in book units</td>
                <td className="py-2.5">Lower is better</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-mono font-semibold text-[#000000]">MSE</td>
                <td className="py-2.5 pr-4">Average squared error (penalises large misses)</td>
                <td className="py-2.5">Lower is better</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-mono font-semibold text-[#000000]">RMSE</td>
                <td className="py-2.5 pr-4">Square root of MSE; primary winner criterion</td>
                <td className="py-2.5">Lower is better</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-mono font-semibold text-[#000000]">R²</td>
                <td className="py-2.5 pr-4">Share of demand variance explained by model</td>
                <td className="py-2.5">Closer to 1.0</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-neutral-500">
          Sparse titles (fewer than 4 active weekly sales) are flagged automatically. Store-wide and
          genre-level series give far more reliable model comparisons.
        </p>
      </section>

      {/* Restocking */}
      <section
        id="restocking"
        className="scroll-mt-24 rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8"
      >
        <h2 className="text-lg font-semibold text-[#000000]">Predictive Restocking Formulas</h2>
        <div className="mt-4 space-y-4 text-sm text-neutral-600">
          <div className="rounded-xl bg-[#FAF9F6] p-4 font-mono text-xs text-neutral-800">
            ROP = ⌈Average Daily Demand × Supplier Lead Time (Days)⌉ + Safety Stock
          </div>
          <div className="rounded-xl bg-[#FAF9F6] p-4 font-mono text-xs text-neutral-800">
            Inventory Position = On-hand Stock + Outstanding Orders − Backorders
          </div>
          <div className="rounded-xl bg-[#FAF9F6] p-4 font-mono text-xs text-neutral-800">
            Suggested Order Qty = max(0, Forecast Demand (4W) + Safety Stock − Inventory Position)
          </div>
          <p className="text-xs leading-relaxed text-neutral-500">
            When a manager approves a recommendation on{" "}
            <Link href="/restocking" className="font-medium text-[#9D7A26] hover:underline">
              Restocking
            </Link>
            , a Purchase Order is created on{" "}
            <Link href="/suppliers" className="font-medium text-[#9D7A26] hover:underline">
              Suppliers
            </Link>
            . Marking that order as received automatically adds stock and logs a movement entry in{" "}
            <Link href="/inventory" className="font-medium text-[#9D7A26] hover:underline">
              Inventory
            </Link>
            .
          </p>
        </div>
      </section>

      {/* Roles */}
      <section
        id="roles"
        className="scroll-mt-24 rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8"
      >
        <h2 className="text-lg font-semibold text-[#000000]">User Roles &amp; Permissions</h2>
        <p className="mt-2 text-sm text-neutral-600">
          Switch roles anytime from the top-right account menu to experience how navigation and
          action permissions change immediately across the app.
        </p>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {ROLES.map((role) => (
            <div key={role} className="rounded-xl border border-neutral-200 p-4">
              <p className="text-sm font-semibold text-[#000000]">{role}</p>
              <p className="mt-1 text-xs leading-relaxed text-neutral-500">
                {ROLE_SUMMARY[role].description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Core Workflows */}
      <section
        id="workflows"
        className="scroll-mt-24 rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8"
      >
        <h2 className="text-lg font-semibold text-[#000000]">End-to-End Workflows</h2>
        <ol className="mt-4 list-decimal space-y-2.5 pl-5 text-sm leading-relaxed text-neutral-600">
          <li>
            <strong>Sell a book:</strong> Go to <em>Point of Sale</em>, add titles to the cart, and
            complete the sale. Stock deducts immediately and appears on the Dashboard and Inventory
            ledger.
          </li>
          <li>
            <strong>Import historical data:</strong> Open <em>Data Import</em> (or click Import CSV
            on Books), upload a <code>.csv</code> or <code>.xlsx</code> file, verify the 5-row
            preview, and commit valid rows.
          </li>
          <li>
            <strong>Forecast &amp; restock:</strong> Run model comparisons on <em>Forecasting</em>,
            then approve or edit low-stock recommendations on <em>Restocking</em> to raise a PO.
          </li>
          <li>
            <strong>Receive stock:</strong> Open <em>Suppliers</em> and mark an open Purchase Order
            as received to replenish shelf quantities automatically.
          </li>
        </ol>
      </section>
    </div>
  );
}
