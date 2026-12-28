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
  accent?: "gold" | "black" | "indigo" | "emerald" | "amber" | "rose" | "slate";
}

const ACCENT_MAP: Record<NonNullable<KpiCardProps["accent"]>, string> = {
  gold: "bg-[#F7F3E8] text-[#9D7A26]",
  black: "bg-black text-white",
  indigo: "bg-[#F7F3E8] text-[#9D7A26]",
  emerald: "bg-[#F7F3E8] text-[#9D7A26]",
  amber: "bg-[#F7F3E8] text-[#9D7A26]",
  rose: "bg-black text-white",
  slate: "bg-neutral-100 text-black",
};

export function KpiCard({
  title,
  value,
  subtitle,
  delta,
  deltaType = "neutral",
  icon: Icon,
  accent = "gold",
}: KpiCardProps) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-5 transition-colors hover:border-[#9D7A26]/50 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium text-neutral-500">{title}</p>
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

      <p className="mt-3 text-2xl font-semibold tracking-tight tabular-nums text-black sm:text-[28px]">
        {value}
      </p>

      {(delta || subtitle) && (
        <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
          {delta && (
            <span
              className={cn(
                "font-medium",
                deltaType === "positive" && "text-[#9D7A26]",
                deltaType === "negative" && "text-black underline decoration-[#9D7A26]/60 underline-offset-2",
                deltaType === "neutral" && "text-neutral-600"
              )}
            >
              {delta}
            </span>
          )}
          {delta && subtitle && <span className="text-neutral-300">·</span>}
          {subtitle && <span className="text-neutral-500">{subtitle}</span>}
        </div>
      )}
    </div>
  );
}
