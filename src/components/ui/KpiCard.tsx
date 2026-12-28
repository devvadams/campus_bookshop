"use client";

import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface KpiCardProps {
  title: string;
  value: string;
  subtitle?: string;
  delta?: string;
  deltaType?: "positive" | "negative" | "neutral";
  icon?: LucideIcon;
  accent?: "indigo" | "emerald" | "amber" | "rose" | "slate";
}

const ACCENT_MAP = {
  indigo: "bg-indigo-50 text-[#4F46E5]",
  emerald: "bg-emerald-50 text-emerald-600",
  amber: "bg-amber-50 text-amber-600",
  rose: "bg-rose-50 text-rose-600",
  slate: "bg-slate-100 text-slate-600",
};

export function KpiCard({
  title,
  value,
  subtitle,
  delta,
  deltaType = "neutral",
  icon: Icon,
  accent = "indigo",
}: KpiCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-5 transition-colors hover:border-slate-300 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium text-slate-500">{title}</p>
        {Icon && (
          <span
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
              ACCENT_MAP[accent]
            )}
          >
            <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </span>
        )}
      </div>

      <p className="mt-3 text-2xl font-semibold tracking-tight tabular-nums text-[#0F172A] sm:text-[28px]">
        {value}
      </p>

      {(delta || subtitle) && (
        <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
          {delta && (
            <span
              className={cn(
                "font-medium",
                deltaType === "positive" && "text-emerald-700",
                deltaType === "negative" && "text-rose-600",
                deltaType === "neutral" && "text-slate-600"
              )}
            >
              {delta}
            </span>
          )}
          {delta && subtitle && <span className="text-slate-300">·</span>}
          {subtitle && <span className="text-slate-500">{subtitle}</span>}
        </div>
      )}
    </div>
  );
}
