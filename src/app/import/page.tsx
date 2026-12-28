"use client";

import React from "react";
import { useBookshop } from "@/context/BookshopContext";
import { ImportSalesWorkspace } from "@/components/ImportSalesModal";
import { AccessGuard } from "@/components/AccessGuard";

export default function CsvDataImportPage() {
  const { importHistory, sales } = useBookshop();

  return (
    <AccessGuard permission="import_data" pageTitle="Data Import">
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#000000] sm:text-3xl">
            Data Import
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            Upload CSV or Excel sales records. Currently storing {sales.length} transactions.
          </p>
        </div>

        <section className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
          <ImportSalesWorkspace />
        </section>

        <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
          <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4 sm:px-6">
            <h2 className="text-base font-semibold text-[#000000]">Import history</h2>
            <span className="text-xs text-neutral-500">{importHistory.length} batches</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="border-b border-neutral-100 bg-[#FAF9F6] text-[11px] font-medium text-neutral-500">
                <tr>
                  <th className="px-5 py-3 sm:px-6">Batch</th>
                  <th className="px-4 py-3">File</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Imported by</th>
                  <th className="px-4 py-3 text-right">Rows</th>
                  <th className="px-4 py-3 text-right">Valid</th>
                  <th className="px-4 py-3 text-right">Duplicates</th>
                  <th className="px-5 py-3 text-right sm:px-6">Rejected</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {importHistory.map((h) => (
                  <tr key={h.id} className="hover:bg-[#FAF9F6]">
                    <td className="px-5 py-3.5 font-mono text-neutral-600 sm:px-6">{h.id}</td>
                    <td className="px-4 py-3.5 font-medium text-[#000000]">{h.fileName}</td>
                    <td className="px-4 py-3.5 text-neutral-500">{h.importedAt}</td>
                    <td className="px-4 py-3.5 text-neutral-600">{h.actor}</td>
                    <td className="px-4 py-3.5 text-right font-mono">{h.totalRows}</td>
                    <td className="px-4 py-3.5 text-right font-mono font-medium text-[#9D7A26]">
                      {h.validRows}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-[#9D7A26]">
                      {h.duplicateRows}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono text-rose-600 sm:px-6">
                      {h.rejectedRows}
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
