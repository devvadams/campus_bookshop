"use client";

import React from "react";
import { Check, Minus } from "lucide-react";
import { useBookshop } from "@/context/BookshopContext";
import { PERMISSION_LABELS, ROLE_PERMISSIONS, ROLE_SUMMARY } from "@/lib/rbac";
import type { UserRole } from "@/lib/types";
import { cn } from "@/lib/utils";
import { AccessGuard } from "@/components/AccessGuard";

const ROLES: UserRole[] = [
  "System Administrator",
  "Bookshop Manager",
  "Inventory Officer",
  "Sales Officer",
];

export default function UsersPage() {
  const { staffAccounts, updateStaffRole, toggleStaffActive, activeUser } = useBookshop();

  return (
    <AccessGuard permission="manage_users" pageTitle="Team & Roles">
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#0F172A] sm:text-3xl">
            Team &amp; Roles
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage staff access levels and inspect the role permission matrix.
          </p>
        </div>

        {/* Staff Accounts */}
        <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white">
          <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
            <h2 className="text-base font-semibold text-[#0F172A]">Staff accounts</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/60 text-xs font-medium text-slate-500">
                <tr>
                  <th className="px-5 py-3 sm:px-6">Staff Member</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Last Active</th>
                  <th className="px-5 py-3 text-right sm:px-6">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {staffAccounts.map((staff) => (
                  <tr key={staff.id} className="hover:bg-slate-50/50">
                    <td className="px-5 py-4 sm:px-6">
                      <p className="font-medium text-[#0F172A]">
                        {staff.name}
                        {staff.id === activeUser.id && (
                          <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                            You
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-slate-500">{staff.email}</p>
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-600">{staff.department}</td>
                    <td className="px-4 py-4">
                      <select
                        value={staff.role}
                        onChange={(e) =>
                          updateStaffRole(staff.id, e.target.value as UserRole)
                        }
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-[#0F172A] focus:border-[#4F46E5] focus:outline-none"
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-500">{staff.lastActive}</td>
                    <td className="px-5 py-4 text-right sm:px-6">
                      <button
                        type="button"
                        onClick={() => toggleStaffActive(staff.id)}
                        className={cn(
                          "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                          staff.active
                            ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                        )}
                      >
                        {staff.active ? "Active" : "Suspended"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Permission Matrix */}
        <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white">
          <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
            <h2 className="text-base font-semibold text-[#0F172A]">Permission matrix</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50/60 text-[11px] font-medium text-slate-500">
                <tr>
                  <th className="px-5 py-3 sm:px-6">Capability</th>
                  {ROLES.map((role) => (
                    <th key={role} className="px-4 py-3 text-center">
                      {ROLE_SUMMARY[role].short}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {PERMISSION_LABELS.map((item) => (
                  <tr key={item.key} className="hover:bg-slate-50/40">
                    <td className="px-5 py-3 sm:px-6">
                      <span className="font-medium text-[#0F172A]">{item.label}</span>
                      <span className="ml-2 text-[11px] text-slate-400">{item.group}</span>
                    </td>
                    {ROLES.map((role) => {
                      const allowed = ROLE_PERMISSIONS[role].includes(item.key);
                      return (
                        <td key={role} className="px-4 py-3 text-center">
                          {allowed ? (
                            <Check className="mx-auto h-4 w-4 text-emerald-600" />
                          ) : (
                            <Minus className="mx-auto h-3.5 w-3.5 text-slate-300" />
                          )}
                        </td>
                      );
                    })}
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
