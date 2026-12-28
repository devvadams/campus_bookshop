"use client";

import { cn } from "@/lib/utils";
import type { RestockStatus, StockStatus } from "@/lib/types";

export function StockStatusPill({ status }: { status: StockStatus }) {
  const styles: Record<StockStatus, string> = {
    "In Stock": "bg-emerald-50 text-emerald-700",
    "Low Stock": "bg-amber-50 text-amber-700",
    Critical: "bg-orange-50 text-orange-700",
    "Out of Stock": "bg-rose-50 text-rose-700",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap",
        styles[status]
      )}
    >
      {status}
    </span>
  );
}

export function RestockStatusPill({ status }: { status: RestockStatus }) {
  const styles: Record<RestockStatus, string> = {
    Pending: "bg-amber-50 text-amber-700",
    Approved: "bg-emerald-50 text-emerald-700",
    Rejected: "bg-rose-50 text-rose-700",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap",
        styles[status]
      )}
    >
      {status}
    </span>
  );
}

export function FormatBadge({ format }: { format: string }) {
  const styles: Record<string, string> = {
    Paperback: "bg-slate-100 text-slate-600",
    Hardcover: "bg-indigo-50 text-indigo-700",
    eBook: "bg-sky-50 text-sky-700",
    Audiobook: "bg-violet-50 text-violet-700",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
        styles[format] ?? "bg-slate-100 text-slate-600"
      )}
    >
      {format}
    </span>
  );
}
