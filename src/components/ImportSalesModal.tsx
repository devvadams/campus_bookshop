"use client";

import React, { useCallback, useRef, useState } from "react";
import * as XLSX from "xlsx";
import { Download, Upload } from "lucide-react";
import { useBookshop } from "@/context/BookshopContext";
import {
  ALL_FORMATS,
  ALL_GENRES,
  REQUIRED_IMPORT_COLUMNS,
  type SaleRecord,
} from "@/lib/types";
import { cn, downloadCSV, formatCurrency, USD_TO_NGN } from "@/lib/utils";
import { Modal } from "@/components/ui/Modal";

interface ParsedRowPreview {
  rowNumber: number;
  status: "valid" | "duplicate" | "rejected";
  reason?: string;
  raw: Record<string, string | number>;
  record?: SaleRecord;
}

interface ValidationSummary {
  fileName: string;
  missingColumns: string[];
  totalRows: number;
  validRecords: SaleRecord[];
  duplicateRows: ParsedRowPreview[];
  rejectedRows: ParsedRowPreview[];
  previewRows: ParsedRowPreview[];
}

export function ImportSalesWorkspace({
  onComplete,
  compact = false,
}: {
  onComplete?: () => void;
  compact?: boolean;
}) {
  const { sales, importSalesRecords, can } = useBookshop();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [currencyMode, setCurrencyMode] = useState<"NGN" | "USD">("NGN");
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<ValidationSummary | null>(null);
  const [processing, setProcessing] = useState(false);

  const normalizeDate = (val: unknown): string => {
    if (val instanceof Date && !Number.isNaN(val.getTime())) {
      return val.toISOString().slice(0, 10);
    }
    if (typeof val === "number" && val > 20000 && val < 80000) {
      const utcDays = Math.floor(val - 25569);
      const date = new Date(utcDays * 86400 * 1000);
      return date.toISOString().slice(0, 10);
    }
    const str = String(val ?? "").trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(str)) return str.slice(0, 10);
    const parsed = new Date(str);
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString().slice(0, 10);
    return "";
  };

  const processFile = useCallback(
    async (file: File) => {
      setError(null);
      setSummary(null);

      const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
      if (!["csv", "xlsx", "xls"].includes(ext)) {
        setError("Unsupported file type. Upload a .csv, .xlsx, or .xls file.");
        return;
      }

      setProcessing(true);
      try {
        const buffer = await file.arrayBuffer();
        const workbook = XLSX.read(buffer, { type: "array", cellDates: true });
        const firstSheet = workbook.SheetNames[0];
        if (!firstSheet) {
          setError("The uploaded file contains no sheets.");
          setProcessing(false);
          return;
        }

        const sheet = workbook.Sheets[firstSheet];
        const jsonRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
          defval: "",
        });

        if (jsonRows.length === 0) {
          setError("The uploaded file has no data rows.");
          setProcessing(false);
          return;
        }

        const detectedColumns = Object.keys(jsonRows[0]).map((c) => c.trim());
        const missingColumns = REQUIRED_IMPORT_COLUMNS.filter(
          (col) => !detectedColumns.includes(col)
        );

        const existingOrderIds = new Set(sales.map((s) => s.OrderID.trim().toLowerCase()));
        const seenInFile = new Set<string>();
        const factor = currencyMode === "USD" ? USD_TO_NGN : 1;

        const validRecords: SaleRecord[] = [];
        const duplicateRows: ParsedRowPreview[] = [];
        const rejectedRows: ParsedRowPreview[] = [];
        const allPreviews: ParsedRowPreview[] = [];

        jsonRows.forEach((row, index) => {
          const cleanRaw: Record<string, string | number> = {};
          for (const key of Object.keys(row)) {
            const v = row[key];
            cleanRaw[key.trim()] =
              v instanceof Date
                ? v.toISOString().slice(0, 10)
                : typeof v === "number"
                ? v
                : String(v ?? "").trim();
          }

          if (missingColumns.length > 0) {
            const preview: ParsedRowPreview = {
              rowNumber: index + 2,
              status: "rejected",
              reason: `Missing columns: ${missingColumns.slice(0, 3).join(", ")}`,
              raw: cleanRaw,
            };
            rejectedRows.push(preview);
            if (index < 5) allPreviews.push(preview);
            return;
          }

          const orderId = String(cleanRaw.OrderID ?? "").trim();
          const orderDate = normalizeDate(row.OrderDate);
          const publisherId = String(cleanRaw.PublisherID ?? "").trim();
          const bookTitle = String(cleanRaw.BookTitle ?? "").trim();
          const author = String(cleanRaw.Author ?? "").trim();
          const genre = String(cleanRaw.Genre ?? "").trim();
          const format = String(cleanRaw.Format ?? "").trim();
          const quantity = Number(cleanRaw.Quantity);
          const unitPriceRaw = Number(cleanRaw.UnitPrice);
          const salesRaw = Number(cleanRaw.Sales);
          const costRaw = Number(cleanRaw.Cost);
          const profitRaw = Number(cleanRaw.Profit);

          const reject = (reason: string) => {
            const p: ParsedRowPreview = {
              rowNumber: index + 2,
              status: "rejected",
              reason,
              raw: cleanRaw,
            };
            rejectedRows.push(p);
            if (index < 5) allPreviews.push(p);
          };

          if (!orderId || !bookTitle || !publisherId || !author) {
            return reject("Missing required identifier.");
          }
          if (!orderDate) return reject("Invalid OrderDate.");
          if (!Number.isFinite(quantity) || quantity <= 0) {
            return reject("Quantity must be greater than 0.");
          }
          if (!Number.isFinite(unitPriceRaw) || unitPriceRaw < 0) {
            return reject("UnitPrice must be numeric.");
          }
          if (!Number.isFinite(salesRaw) || !Number.isFinite(costRaw) || !Number.isFinite(profitRaw)) {
            return reject("Sales, Cost, or Profit must be numeric.");
          }

          const lowerId = orderId.toLowerCase();
          if (existingOrderIds.has(lowerId) || seenInFile.has(lowerId)) {
            const p: ParsedRowPreview = {
              rowNumber: index + 2,
              status: "duplicate",
              reason: existingOrderIds.has(lowerId)
                ? "OrderID already exists"
                : "Duplicate OrderID in file",
              raw: cleanRaw,
            };
            duplicateRows.push(p);
            if (index < 5) allPreviews.push(p);
            return;
          }

          seenInFile.add(lowerId);
          const unitPrice = Math.round(unitPriceRaw * factor);
          const salesVal = Math.round(salesRaw * factor);
          const costVal = Math.round(costRaw * factor);

          const rec: SaleRecord = {
            OrderID: orderId,
            OrderDate: orderDate,
            PublisherID: publisherId,
            BookTitle: bookTitle,
            Author: author,
            Genre: (ALL_GENRES.includes(genre as (typeof ALL_GENRES)[number]) ? genre : genre) || "Non-Fiction",
            Format: (ALL_FORMATS.includes(format as (typeof ALL_FORMATS)[number]) ? format : format) || "Paperback",
            Quantity: Math.round(quantity),
            UnitPrice: unitPrice,
            Sales: salesVal,
            Cost: costVal,
            Profit: salesVal - costVal,
            Country: String(cleanRaw.Country ?? "Nigeria"),
            State: String(cleanRaw.State ?? "Nasarawa"),
            City: String(cleanRaw.City ?? "Lafia"),
            Region: String(cleanRaw.Region ?? "North-Central"),
          };
          validRecords.push(rec);
          if (index < 5) {
            allPreviews.push({
              rowNumber: index + 2,
              status: "valid",
              raw: { ...cleanRaw, Sales: salesVal },
              record: rec,
            });
          }
        });

        setSummary({
          fileName: file.name,
          missingColumns,
          totalRows: jsonRows.length,
          validRecords,
          duplicateRows,
          rejectedRows,
          previewRows: allPreviews,
        });
      } catch {
        setError("Could not parse file. Ensure it is a valid CSV or Excel workbook.");
      } finally {
        setProcessing(false);
      }
    },
    [sales, currencyMode]
  );

  const handleDownloadSample = () => {
    downloadCSV(
      "FULAFIA_Sales_Template_NGN.csv",
      [...REQUIRED_IMPORT_COLUMNS, "Country", "State", "City", "Region"],
      [
        ["B3-309001", "2025-01-05", "Publisher_044", "Book_367", "Author_66", "Mystery", "Paperback", 4, 55935, 223740, 167265, 56475, "Nigeria", "Nasarawa", "Lafia", "North-Central"],
        ["B3-309002", "2025-01-06", "Publisher_006", "Book_4781", "Author_2347", "Self-Help", "Hardcover", 3, 66960, 200880, 139125, 61755, "Nigeria", "Nasarawa", "Lafia", "North-Central"],
        ["B3-300000", "2024-06-30", "Publisher_044", "Book_367", "Author_66", "Mystery", "Paperback", 6, 55935, 335610, 250905, 84705, "Nigeria", "Lagos", "Ikeja", "South-West"],
        ["B3-309003", "2025-01-08", "Publisher_002", "Book_2303", "Author_1847", "Self-Help", "eBook", -2, 43890, -87780, -53580, -34200, "Nigeria", "FCT", "Abuja", "North-Central"],
        ["B3-309004", "2025-01-09", "Publisher_013", "Book_64", "Author_2687", "Fiction", "Paperback", 5, 23175, 115875, 81810, 34065, "Nigeria", "Nasarawa", "Lafia", "North-Central"],
      ]
    );
  };

  const handleLoadBuiltInSample = () => {
    const csv = [
      [...REQUIRED_IMPORT_COLUMNS, "Country", "State", "City", "Region"].join(","),
      "B3-309001,2025-01-05,Publisher_044,Book_367,Author_66,Mystery,Paperback,4,55935,223740,167265,56475,Nigeria,Nasarawa,Lafia,North-Central",
      "B3-309002,2025-01-06,Publisher_006,Book_4781,Author_2347,Self-Help,Hardcover,3,66960,200880,139125,61755,Nigeria,Nasarawa,Lafia,North-Central",
      "B3-300000,2024-06-30,Publisher_044,Book_367,Author_66,Mystery,Paperback,6,55935,335610,250905,84705,Nigeria,Lagos,Ikeja,South-West",
      "B3-309003,2025-01-08,Publisher_002,Book_2303,Author_1847,Self-Help,eBook,-2,43890,-87780,-53580,-34200,Nigeria,FCT,Abuja,North-Central",
      "B3-309004,2025-01-09,Publisher_013,Book_64,Author_2687,Fiction,Paperback,5,23175,115875,81810,34065,Nigeria,Nasarawa,Lafia,North-Central",
    ].join("\n");
    const file = new File([csv], "sample_sales_jan2025.csv", { type: "text/csv" });
    void processFile(file);
  };

  const handleConfirmImport = () => {
    if (!summary || summary.validRecords.length === 0) return;
    importSalesRecords(summary.validRecords, {
      fileName: summary.fileName,
      totalRows: summary.totalRows,
      duplicateRows: summary.duplicateRows.length,
      rejectedRows: summary.rejectedRows.length,
    });
    setSummary(null);
    onComplete?.();
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="inline-flex w-fit rounded-xl border border-neutral-200 bg-[#FAF9F6] p-1 text-xs">
          <button
            type="button"
            onClick={() => setCurrencyMode("NGN")}
            className={cn(
              "rounded-lg px-3 py-1.5 font-medium transition-colors",
              currencyMode === "NGN" ? "bg-white text-[#000000] shadow-xs" : "text-neutral-500"
            )}
          >
            File is in NGN (₦)
          </button>
          <button
            type="button"
            onClick={() => setCurrencyMode("USD")}
            className={cn(
              "rounded-lg px-3 py-1.5 font-medium transition-colors",
              currencyMode === "USD" ? "bg-white text-[#000000] shadow-xs" : "text-neutral-500"
            )}
          >
            Convert USD → NGN
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadSample}
            className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-[#FAF9F6]"
          >
            <Download className="h-3.5 w-3.5" />
            Template
          </button>
          <button
            type="button"
            onClick={handleLoadBuiltInSample}
            className="rounded-xl border border-[#E2D4AE] bg-[#F7F3E8] px-3 py-1.5 text-xs font-medium text-[#9D7A26] hover:bg-[#EFE6CF]"
          >
            Load sample CSV
          </button>
        </div>
      </div>

      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const file = e.dataTransfer.files?.[0];
          if (file) void processFile(file);
        }}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed text-center transition-colors",
          compact ? "px-6 py-10" : "px-6 py-14",
          dragging
            ? "border-[#9D7A26] bg-[#F7F3E8]/50"
            : "border-neutral-300 bg-[#FAF9F6] hover:border-[#9D7A26] hover:bg-[#F7F3E8]/30"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".csv,.xlsx,.xls"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void processFile(file);
            e.target.value = "";
          }}
        />
        <Upload className="h-6 w-6 text-neutral-400" strokeWidth={1.75} />
        <p className="mt-3 text-sm font-medium text-[#000000]">
          {processing ? "Validating file..." : "Drop a CSV or Excel file here, or click to browse"}
        </p>
        <p className="mt-1 text-xs text-neutral-500">
          Validates 12 required columns and skips duplicate OrderIDs
        </p>
      </div>

      {/* Required columns list */}
      <div className="flex flex-wrap gap-1.5">
        {REQUIRED_IMPORT_COLUMNS.map((col) => {
          const isMissing = summary?.missingColumns.includes(col);
          const isPresent = summary && !isMissing;
          return (
            <span
              key={col}
              className={cn(
                "rounded-md border px-2 py-0.5 font-mono text-[11px]",
                isMissing
                  ? "border-rose-200 bg-rose-50 text-rose-700"
                  : isPresent
                  ? "border-[#E2D4AE] bg-[#F7F3E8] text-[#9D7A26]"
                  : "border-neutral-200 bg-white text-neutral-500"
              )}
            >
              {col}
            </span>
          );
        })}
      </div>

      {error && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {error}
        </p>
      )}

      {summary && (
        <div className="space-y-5">
          {summary.missingColumns.length > 0 && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
              <span className="font-semibold">Missing columns:</span>{" "}
              <span className="font-mono">{summary.missingColumns.join(", ")}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-neutral-200 bg-white p-4">
              <p className="text-xs text-neutral-500">Total Rows</p>
              <p className="mt-1 text-xl font-semibold tabular-nums text-[#000000]">
                {summary.totalRows}
              </p>
            </div>
            <div className="rounded-xl border border-[#E2D4AE] bg-[#F7F3E8]/60 p-4">
              <p className="text-xs text-[#9D7A26]">Valid</p>
              <p className="mt-1 text-xl font-semibold tabular-nums text-[#83651E]">
                {summary.validRecords.length}
              </p>
            </div>
            <div className="rounded-xl border border-[#E2D4AE] bg-[#F7F3E8]/60 p-4">
              <p className="text-xs text-[#9D7A26]">Duplicates</p>
              <p className="mt-1 text-xl font-semibold tabular-nums text-[#9D7A26]">
                {summary.duplicateRows.length}
              </p>
            </div>
            <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4">
              <p className="text-xs text-rose-700">Rejected</p>
              <p className="mt-1 text-xl font-semibold tabular-nums text-rose-800">
                {summary.rejectedRows.length}
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-neutral-200">
            <div className="border-b border-neutral-200 bg-[#FAF9F6] px-4 py-2.5 text-xs font-medium text-neutral-600">
              Preview — First {summary.previewRows.length} rows of {summary.fileName}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-xs">
                <thead className="border-b border-neutral-200 bg-white text-[11px] font-medium text-neutral-500">
                  <tr>
                    <th className="px-3 py-2.5">Row</th>
                    <th className="px-3 py-2.5">Status</th>
                    <th className="px-3 py-2.5">Order ID</th>
                    <th className="px-3 py-2.5">Date</th>
                    <th className="px-3 py-2.5">Title</th>
                    <th className="px-3 py-2.5">Format</th>
                    <th className="px-3 py-2.5 text-right">Qty</th>
                    <th className="px-3 py-2.5 text-right">Sales</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 bg-white">
                  {summary.previewRows.map((p) => (
                    <tr
                      key={p.rowNumber}
                      className={cn(
                        p.status === "duplicate" && "bg-[#F7F3E8]/40",
                        p.status === "rejected" && "bg-rose-50/30"
                      )}
                    >
                      <td className="px-3 py-2.5 font-mono text-neutral-400">{p.rowNumber}</td>
                      <td className="px-3 py-2.5">
                        <span
                          title={p.reason}
                          className={cn(
                            "rounded-full px-2 py-0.5 text-[11px] font-medium",
                            p.status === "valid" && "bg-[#F7F3E8] text-[#9D7A26]",
                            p.status === "duplicate" && "bg-[#F7F3E8] text-[#9D7A26]",
                            p.status === "rejected" && "bg-rose-50 text-rose-700"
                          )}
                        >
                          {p.status === "valid"
                            ? "Valid"
                            : p.status === "duplicate"
                            ? "Duplicate"
                            : "Rejected"}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 font-mono text-neutral-700">
                        {String(p.raw.OrderID ?? "—")}
                      </td>
                      <td className="px-3 py-2.5 text-neutral-600">
                        {String(p.raw.OrderDate ?? "—")}
                      </td>
                      <td className="px-3 py-2.5 font-medium text-[#000000]">
                        {String(p.raw.BookTitle ?? "—")}
                      </td>
                      <td className="px-3 py-2.5 text-neutral-600">
                        {String(p.raw.Format ?? "—")}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono">
                        {String(p.raw.Quantity ?? "—")}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono font-medium">
                        {Number.isFinite(Number(p.raw.Sales))
                          ? formatCurrency(Number(p.raw.Sales))
                          : String(p.raw.Sales ?? "—")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setSummary(null)}
              className="rounded-xl border border-neutral-200 bg-white px-4 py-2 text-xs font-medium text-neutral-700 hover:bg-[#FAF9F6]"
            >
              Clear
            </button>
            <button
              type="button"
              disabled={
                !can("import_data") ||
                summary.validRecords.length === 0 ||
                summary.missingColumns.length > 0
              }
              onClick={handleConfirmImport}
              className="rounded-xl bg-[#9D7A26] px-5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#83651E] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Import {summary.validRecords.length} record
              {summary.validRecords.length === 1 ? "" : "s"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function ImportSalesModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Import sales data"
      description="Upload a CSV or Excel file with historical bookstore sales."
      maxWidthClass="max-w-3xl"
    >
      <ImportSalesWorkspace compact onComplete={onClose} />
    </Modal>
  );
}
