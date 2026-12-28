"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeftRight,
  BarChart3,
  Bell,
  BookOpen,
  BookText,
  Check,
  ChevronDown,
  FileSpreadsheet,
  LayoutDashboard,
  LogOut,
  Menu,
  PackageCheck,
  RotateCcw,
  Search,
  ShoppingCart,
  TrendingUp,
  Truck,
  Users,
  X,
} from "lucide-react";
import { useBookshop } from "@/context/BookshopContext";
import { ROLE_SUMMARY, type Permission } from "@/lib/rbac";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/lib/types";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  permission?: Permission;
  badge?: "restock";
}

const NAV_GROUPS: Array<{ title: string; items: NavItem[] }> = [
  {
    title: "Workspace",
    items: [
      { label: "Dashboard", href: "/", icon: LayoutDashboard, permission: "view_dashboard" },
      { label: "Books", href: "/books", icon: BookOpen, permission: "view_books" },
      { label: "Inventory", href: "/inventory", icon: ArrowLeftRight, permission: "view_inventory" },
      { label: "Point of Sale", href: "/pos", icon: ShoppingCart, permission: "use_pos" },
    ],
  },
  {
    title: "Operations",
    items: [
      { label: "Suppliers", href: "/suppliers", icon: Truck, permission: "view_suppliers" },
      { label: "Data Import", href: "/import", icon: FileSpreadsheet, permission: "import_data" },
      { label: "Forecasting", href: "/forecasting", icon: TrendingUp, permission: "view_forecasting" },
      { label: "Restocking", href: "/restocking", icon: PackageCheck, permission: "view_restocking", badge: "restock" },
      { label: "Reports", href: "/reports", icon: BarChart3, permission: "view_reports" },
    ],
  },
  {
    title: "System",
    items: [
      { label: "Team & Roles", href: "/users", icon: Users, permission: "manage_users" },
      { label: "Project Guide", href: "/guide", icon: BookText },
    ],
  },
];

const ROLES: UserRole[] = [
  "Bookshop Manager",
  "Inventory Officer",
  "Sales Officer",
  "System Administrator",
];

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    activeRole,
    activeUser,
    setActiveRole,
    logout,
    can,
    lowStockBooks,
    urgentRestockCount,
    globalSearch,
    setGlobalSearch,
    toasts,
    dismissToast,
    resetDemoData,
  } = useBookshop();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (userRef.current && !userRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Render clean full-screen sign-in route without sidebar/header
  if (pathname === "/login") {
    return (
      <>
        {children}
        <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex flex-col gap-2 sm:bottom-6 sm:right-6">
          {toasts.map((t) => (
            <div
              key={t.id}
              className="pointer-events-auto flex w-80 max-w-[calc(100vw-2rem)] items-start justify-between gap-3 rounded-xl border border-neutral-200 bg-white px-4 py-3 shadow-lg"
            >
              <div className="min-w-0">
                <p
                  className={cn(
                    "text-xs font-semibold",
                    t.type === "error" ? "text-[#9D7A26]" : "text-black"
                  )}
                >
                  {t.title}
                </p>
                {t.description && (
                  <p className="mt-0.5 text-[11px] leading-snug text-neutral-500">
                    {t.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                className="rounded p-0.5 text-neutral-400 hover:text-black"
                aria-label="Dismiss"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </>
    );
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pathname !== "/books") {
      router.push("/books");
    }
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col bg-white">
      {/* Brand */}
      <div className="flex h-16 items-center gap-3 px-6">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#9D7A26] text-white">
          <BookOpen className="h-4 w-4" strokeWidth={2} />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold tracking-tight text-black">
            FULAFIA Bookshop
          </p>
          <p className="truncate text-[11px] text-neutral-400">Lafia, Nigeria</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4" aria-label="Main navigation">
        {NAV_GROUPS.map((group) => {
          const visibleItems = group.items.filter(
            (item) => !item.permission || can(item.permission)
          );
          if (visibleItems.length === 0) return null;

          return (
            <div key={group.title}>
              <p className="mb-2 px-3 text-[11px] font-medium text-neutral-400">
                {group.title}
              </p>
              <ul className="space-y-0.5">
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  const active =
                    item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          "flex items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium transition-colors",
                          active
                            ? "bg-[#F7F3E8] text-[#9D7A26]"
                            : "text-neutral-600 hover:bg-neutral-50 hover:text-black"
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <Icon
                            className={cn(
                              "h-[17px] w-[17px] shrink-0",
                              active ? "text-[#9D7A26]" : "text-neutral-400"
                            )}
                            strokeWidth={1.75}
                          />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.badge === "restock" && urgentRestockCount > 0 && (
                          <span
                            className={cn(
                              "shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums",
                              active
                                ? "bg-[#9D7A26] text-white"
                                : "bg-black text-white"
                            )}
                          >
                            {urgentRestockCount}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      {/* Role summary */}
      <div className="border-t border-neutral-100 p-4">
        <p className="text-[11px] font-semibold text-black">{activeRole}</p>
        <p className="mt-0.5 text-[11px] leading-snug text-neutral-400">
          {ROLE_SUMMARY[activeRole].description}
        </p>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#FAF9F6]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-neutral-200 bg-white lg:fixed lg:inset-y-0 lg:left-0 lg:block">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 w-72 max-w-[85vw] border-r border-neutral-200 bg-white shadow-xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 z-10 rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-100"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-60">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-neutral-200 bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-black hover:bg-neutral-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <form onSubmit={handleSearchSubmit} className="relative w-full max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search books, authors..."
                className="w-full rounded-xl border border-neutral-200 bg-[#FAF9F6] py-2 pl-9 pr-3 text-sm text-black placeholder:text-neutral-400 focus:border-[#9D7A26] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9D7A26]/20"
              />
            </form>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <span
              className={cn(
                "hidden items-center rounded-full border px-3 py-1 text-xs font-medium sm:inline-flex",
                ROLE_SUMMARY[activeRole].badgeClass
              )}
            >
              {activeRole}
            </span>

            {can("view_restocking") && (
              <div className="relative" ref={notifRef}>
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((o) => !o);
                    setUserMenuOpen(false);
                  }}
                  className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 bg-white text-black transition-colors hover:border-[#9D7A26]"
                  aria-label={`Low stock alerts (${lowStockBooks.length})`}
                >
                  <Bell className="h-4 w-4" strokeWidth={1.75} />
                  {lowStockBooks.length > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#9D7A26] px-1 text-[10px] font-semibold text-white">
                      {lowStockBooks.length > 99 ? "99+" : lowStockBooks.length}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="fixed left-4 right-4 top-[68px] overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-lg sm:absolute sm:left-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-80">
                    <div className="border-b border-neutral-100 px-4 py-3">
                      <p className="text-sm font-semibold text-black">Low-stock alerts</p>
                      <p className="text-xs text-neutral-500">
                        {lowStockBooks.length} titles below reorder point
                      </p>
                    </div>
                    <div className="max-h-72 divide-y divide-neutral-100 overflow-y-auto">
                      {lowStockBooks.slice(0, 6).map((book) => (
                        <Link
                          key={book.id}
                          href="/restocking"
                          onClick={() => setNotifOpen(false)}
                          className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-neutral-50"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-black">
                              {book.title}
                            </p>
                            <p className="truncate text-xs text-neutral-500">
                              {book.format} · {book.publisher}
                            </p>
                          </div>
                          <span
                            className={cn(
                              "shrink-0 rounded-full px-2 py-0.5 text-xs font-medium tabular-nums",
                              book.availableQty === 0
                                ? "bg-black text-white"
                                : "bg-[#F7F3E8] text-[#9D7A26]"
                            )}
                          >
                            {book.availableQty}/{book.reorderLevel}
                          </span>
                        </Link>
                      ))}
                    </div>
                    <div className="border-t border-neutral-100 bg-[#FAF9F6] px-4 py-2.5">
                      <Link
                        href="/restocking"
                        onClick={() => setNotifOpen(false)}
                        className="block text-center text-xs font-medium text-[#9D7A26] hover:underline"
                      >
                        Review restocking
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* User Menu */}
            <div className="relative" ref={userRef}>
              <button
                type="button"
                onClick={() => {
                  setUserMenuOpen((o) => !o);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 rounded-xl border border-neutral-200 bg-white py-1 pl-1.5 pr-2 text-left transition-colors hover:border-[#9D7A26]"
                aria-label="Account menu"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-black text-[11px] font-semibold text-white">
                  {getInitials(activeUser.name)}
                </span>
                <span className="hidden text-xs font-medium text-black md:block">
                  {activeUser.name}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-neutral-400" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-lg">
                  <div className="border-b border-neutral-100 px-4 py-3">
                    <p className="truncate text-sm font-semibold text-black">
                      {activeUser.name}
                    </p>
                    <p className="truncate font-mono text-[11px] text-neutral-500">
                      @{activeUser.username} · {activeUser.email}
                    </p>
                  </div>
                  <div className="p-2">
                    <p className="px-2.5 py-1.5 text-[11px] font-medium text-neutral-400">
                      Quick switch role
                    </p>
                    {ROLES.map((role) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => {
                          setActiveRole(role);
                          setUserMenuOpen(false);
                        }}
                        className={cn(
                          "flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition-colors",
                          activeRole === role
                            ? "bg-[#F7F3E8] text-[#9D7A26]"
                            : "text-neutral-600 hover:bg-neutral-50 hover:text-black"
                        )}
                      >
                        <span>{role}</span>
                        {activeRole === role && <Check className="h-3.5 w-3.5" />}
                      </button>
                    ))}
                  </div>
                  <div className="space-y-0.5 border-t border-neutral-100 p-2">
                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        logout();
                        router.push("/login");
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-black hover:bg-neutral-50"
                    >
                      <LogOut className="h-3.5 w-3.5 text-[#9D7A26]" />
                      <span>Sign out</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        resetDemoData();
                        setUserMenuOpen(false);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-neutral-500 hover:bg-neutral-50 hover:text-black"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Reset demo data</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-9">
          {children}
        </main>
      </div>

      {/* Minimal Toast Stack */}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex flex-col gap-2 sm:bottom-6 sm:right-6">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex w-80 max-w-[calc(100vw-2rem)] items-start justify-between gap-3 rounded-xl border border-neutral-200 bg-white px-4 py-3 shadow-lg"
          >
            <div className="min-w-0">
              <p
                className={cn(
                  "text-xs font-semibold",
                  t.type === "error" ? "text-[#9D7A26]" : "text-black"
                )}
              >
                {t.title}
              </p>
              {t.description && (
                <p className="mt-0.5 text-[11px] leading-snug text-neutral-500">
                  {t.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="rounded p-0.5 text-neutral-400 hover:text-black"
              aria-label="Dismiss"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
