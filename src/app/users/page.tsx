"use client";

import React, { useState } from "react";
import { Check, Eye, EyeOff, KeyRound, Minus, Plus } from "lucide-react";
import { useBookshop } from "@/context/BookshopContext";
import { PERMISSION_LABELS, ROLE_PERMISSIONS, ROLE_SUMMARY } from "@/lib/rbac";
import type { StaffAccount, UserRole } from "@/lib/types";
import { cn } from "@/lib/utils";
import { AccessGuard } from "@/components/AccessGuard";
import { Modal } from "@/components/ui/Modal";

const ROLES: UserRole[] = [
  "System Administrator",
  "Bookshop Manager",
  "Inventory Officer",
  "Sales Officer",
];

function generateTempPassword(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  let out = "Ful@";
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export default function UsersPage() {
  const {
    staffAccounts,
    updateStaffRole,
    updateStaffCredentials,
    createStaffAccount,
    toggleStaffActive,
    activeUser,
  } = useBookshop();

  // Assign / Reset Credentials Modal state
  const [credTarget, setCredTarget] = useState<StaffAccount | null>(null);
  const [credUsername, setCredUsername] = useState("");
  const [credPassword, setCredPassword] = useState("");
  const [showCredPass, setShowCredPass] = useState(true);
  const [credError, setCredError] = useState<string | null>(null);

  // Add Staff Modal state
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newDept, setNewDept] = useState("Bookshop Operations");
  const [newRole, setNewRole] = useState<UserRole>("Sales Officer");
  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showNewPass, setShowNewPass] = useState(true);
  const [addError, setAddError] = useState<string | null>(null);

  // Track which row's password is temporarily revealed in the table
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const openCredentialsModal = (staff: StaffAccount) => {
    setCredTarget(staff);
    setCredUsername(staff.username);
    setCredPassword(staff.password);
    setShowCredPass(true);
    setCredError(null);
  };

  const handleSaveCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    if (!credTarget) return;
    setCredError(null);
    const res = updateStaffCredentials(credTarget.id, credUsername, credPassword);
    if (!res.ok) {
      setCredError(res.error ?? "Could not update credentials.");
      return;
    }
    setCredTarget(null);
  };

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    setAddError(null);
    const res = createStaffAccount({
      name: newName,
      email: newEmail,
      department: newDept,
      role: newRole,
      username: newUsername,
      password: newPassword,
    });
    if (!res.ok) {
      setAddError(res.error ?? "Could not create account.");
      return;
    }
    setNewName("");
    setNewEmail("");
    setNewUsername("");
    setNewPassword("");
    setAddOpen(false);
  };

  return (
    <AccessGuard permission="manage_users" pageTitle="Team & Roles">
      <div className="space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-black sm:text-3xl">
              Team &amp; Roles
            </h1>
            <p className="mt-1 text-sm text-neutral-500">
              Assign user roles and manage login credentials for each staff account.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setNewPassword(generateTempPassword());
              setAddError(null);
              setAddOpen(true);
            }}
            className="inline-flex w-fit items-center gap-1.5 rounded-xl bg-black px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#9D7A26]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add staff account
          </button>
        </div>

        {/* Staff Accounts & Credentials */}
        <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
          <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4 sm:px-6">
            <h2 className="text-base font-semibold text-black">Staff accounts &amp; logins</h2>
            <span className="text-xs text-neutral-500">{staffAccounts.length} accounts</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-neutral-100 bg-neutral-50/70 text-xs font-medium text-neutral-500">
                <tr>
                  <th className="px-5 py-3 sm:px-6">Staff Member</th>
                  <th className="px-4 py-3">Username</th>
                  <th className="px-4 py-3">Password</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right sm:px-6">Credentials</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {staffAccounts.map((staff) => {
                  const revealed = Boolean(revealedIds[staff.id]);
                  return (
                    <tr key={staff.id} className="hover:bg-neutral-50/50">
                      <td className="px-5 py-4 sm:px-6">
                        <p className="font-medium text-black">
                          {staff.name}
                          {staff.id === activeUser.id && (
                            <span className="ml-2 rounded-full bg-[#F7F3E8] px-2 py-0.5 text-[10px] font-medium text-[#9D7A26]">
                              You
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-neutral-500">
                          {staff.email} · {staff.department}
                        </p>
                      </td>
                      <td className="px-4 py-4 font-mono text-xs font-medium text-black">
                        @{staff.username}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-neutral-600">
                            {revealed ? staff.password : "••••••••••"}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedIds((prev) => ({
                                ...prev,
                                [staff.id]: !prev[staff.id],
                              }))
                            }
                            className="text-neutral-400 hover:text-black"
                            aria-label={revealed ? "Hide password" : "Reveal password"}
                          >
                            {revealed ? (
                              <EyeOff className="h-3.5 w-3.5" />
                            ) : (
                              <Eye className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <select
                          value={staff.role}
                          onChange={(e) =>
                            updateStaffRole(staff.id, e.target.value as UserRole)
                          }
                          className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-black focus:border-[#9D7A26] focus:outline-none"
                        >
                          {ROLES.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-4">
                        <button
                          type="button"
                          onClick={() => toggleStaffActive(staff.id)}
                          className={cn(
                            "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                            staff.active
                              ? "bg-[#F7F3E8] text-[#9D7A26] hover:bg-[#EFE6CF]"
                              : "bg-neutral-100 text-neutral-500 hover:bg-neutral-200"
                          )}
                        >
                          {staff.active ? "Active" : "Suspended"}
                        </button>
                      </td>
                      <td className="px-5 py-4 text-right sm:px-6">
                        <button
                          type="button"
                          onClick={() => openCredentialsModal(staff)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-black transition-colors hover:border-[#9D7A26] hover:text-[#9D7A26]"
                        >
                          <KeyRound className="h-3.5 w-3.5" />
                          Assign login
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Permission Matrix */}
        <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
          <div className="border-b border-neutral-100 px-5 py-4 sm:px-6">
            <h2 className="text-base font-semibold text-black">Permission matrix</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="border-b border-neutral-100 bg-neutral-50/70 text-[11px] font-medium text-neutral-500">
                <tr>
                  <th className="px-5 py-3 sm:px-6">Capability</th>
                  {ROLES.map((role) => (
                    <th key={role} className="px-4 py-3 text-center">
                      {ROLE_SUMMARY[role].short}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {PERMISSION_LABELS.map((item) => (
                  <tr key={item.key} className="hover:bg-neutral-50/40">
                    <td className="px-5 py-3 sm:px-6">
                      <span className="font-medium text-black">{item.label}</span>
                      <span className="ml-2 text-[11px] text-neutral-400">{item.group}</span>
                    </td>
                    {ROLES.map((role) => {
                      const allowed = ROLE_PERMISSIONS[role].includes(item.key);
                      return (
                        <td key={role} className="px-4 py-3 text-center">
                          {allowed ? (
                            <Check className="mx-auto h-4 w-4 text-[#9D7A26]" />
                          ) : (
                            <Minus className="mx-auto h-3.5 w-3.5 text-neutral-300" />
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

        {/* Assign Login Credentials Modal */}
        <Modal
          open={Boolean(credTarget)}
          onClose={() => setCredTarget(null)}
          title={`Assign login — ${credTarget?.name ?? ""}`}
          description={credTarget ? `${credTarget.role} · ${credTarget.email}` : undefined}
          maxWidthClass="max-w-md"
        >
          {credTarget && (
            <form onSubmit={handleSaveCredentials} className="space-y-4 text-sm">
              {credError && (
                <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                  {credError}
                </p>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-medium text-neutral-600">
                  Username
                </label>
                <input
                  required
                  value={credUsername}
                  onChange={(e) => setCredUsername(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 font-mono text-sm text-black focus:border-[#9D7A26] focus:outline-none focus:ring-2 focus:ring-[#9D7A26]/20"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-medium text-neutral-600">Password</label>
                  <button
                    type="button"
                    onClick={() => setCredPassword(generateTempPassword())}
                    className="text-[11px] font-medium text-[#9D7A26] hover:underline"
                  >
                    Generate password
                  </button>
                </div>
                <div className="relative">
                  <input
                    required
                    type={showCredPass ? "text" : "password"}
                    value={credPassword}
                    onChange={(e) => setCredPassword(e.target.value)}
                    className="w-full rounded-xl border border-neutral-200 py-2.5 pl-3.5 pr-10 font-mono text-sm text-black focus:border-[#9D7A26] focus:outline-none focus:ring-2 focus:ring-[#9D7A26]/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCredPass((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-black"
                  >
                    {showCredPass ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                <p className="mt-1.5 text-[11px] text-neutral-500">
                  Minimum 6 characters. Takes effect immediately on the Sign in page.
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCredTarget(null)}
                  className="rounded-xl border border-neutral-200 px-4 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#9D7A26] px-4 py-2 text-xs font-medium text-white hover:bg-[#83651E]"
                >
                  Save credentials
                </button>
              </div>
            </form>
          )}
        </Modal>

        {/* Add Staff Account Modal */}
        <Modal
          open={addOpen}
          onClose={() => setAddOpen(false)}
          title="Add staff account"
          description="Create a user with an assigned role and login credentials."
          maxWidthClass="max-w-lg"
        >
          <form onSubmit={handleAddStaff} className="space-y-4 text-sm">
            {addError && (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {addError}
              </p>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-neutral-600">
                  Full name *
                </label>
                <input
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Samuel Bello"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm text-black focus:border-[#9D7A26] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-neutral-600">Email *</label>
                <input
                  required
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="s.bello@fulafia.edu.ng"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm text-black focus:border-[#9D7A26] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-neutral-600">
                  Department
                </label>
                <input
                  value={newDept}
                  onChange={(e) => setNewDept(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm text-black focus:border-[#9D7A26] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-neutral-600">Role</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as UserRole)}
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm text-black focus:border-[#9D7A26] focus:outline-none"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-neutral-600">
                  Username *
                </label>
                <input
                  required
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder="e.g. sbello"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 font-mono text-sm text-black focus:border-[#9D7A26] focus:outline-none"
                />
              </div>
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-xs font-medium text-neutral-600">Password *</label>
                  <button
                    type="button"
                    onClick={() => setNewPassword(generateTempPassword())}
                    className="text-[11px] font-medium text-[#9D7A26] hover:underline"
                  >
                    Generate
                  </button>
                </div>
                <div className="relative">
                  <input
                    required
                    type={showNewPass ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full rounded-xl border border-neutral-200 py-2 pl-3 pr-9 font-mono text-sm text-black focus:border-[#9D7A26] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPass((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-black"
                  >
                    {showNewPass ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="rounded-xl border border-neutral-200 px-4 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-black px-4 py-2 text-xs font-medium text-white hover:bg-[#9D7A26]"
              >
                Create account
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </AccessGuard>
  );
}
