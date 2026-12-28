"use client";

import { cn } from "@/lib/utils";
import type { RestockStatus, StockStatus } from "@/lib/types";

export function StockStatusPill({ status }: { status: StockStatus }) {
  const styles: Record<StockStatus, string> = {
    "In Stock": "bg-[#F7F3E8] text-[#9D7A26]",
    "Low Stock": "bg-neutral-100 text-black",
    Critical: "bg-neutral-900 text-[#F7F3E8]",
    "Out of Stock": "bg-black text-white",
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
    Pending: "bg-[#F7F3E8] text-[#9D7A26]",
    Approved: "bg-black text-white",
    Rejected: "bg-neutral-100 text-neutral-500",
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
    Paperback: "bg-neutral-100 text-neutral-700",
    Hardcover: "bg-[#F7F3E8] text-[#9D7A26]",
    eBook: "border border-neutral-200 bg-white text-black",
    Audiobook: "bg-black text-white",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
        styles[format] ?? "bg-neutral-100 text-neutral-700"
      )}
    >
      {format}
    </span>
  );
}
