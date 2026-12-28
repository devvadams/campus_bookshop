"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, Eye, EyeOff } from "lucide-react";
import { useBookshop } from "@/context/BookshopContext";
import { ROLE_SUMMARY } from "@/lib/rbac";

export default function LoginPage() {
  const router = useRouter();
  const { login, staffAccounts } = useBookshop();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const result = login(identifier, password);
    if (!result.ok || !result.user) {
      setError(result.error ?? "Sign in failed.");
      return;
    }
    router.push(ROLE_SUMMARY[result.user.role].defaultHome);
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-4 py-10">
      <div className="w-full max-w-sm">
        {/* Brand */}
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#9D7A26] text-white">
            <BookOpen className="h-5 w-5" strokeWidth={2} />
          </div>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-black">
            FULAFIA Bookshop
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            Sign in with your assigned staff credentials
          </p>
        </div>

        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-6"
        >
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="login-identifier"
              className="mb-1.5 block text-xs font-medium text-neutral-700"
            >
              Username or Email
            </label>
            <input
              id="login-identifier"
              type="text"
              autoComplete="username"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="e.g. manager or admin"
              className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm text-black placeholder:text-neutral-400 focus:border-[#9D7A26] focus:outline-none focus:ring-2 focus:ring-[#9D7A26]/20"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1.5 block text-xs font-medium text-neutral-700"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-xl border border-neutral-200 bg-white py-2.5 pl-3.5 pr-10 text-sm text-black placeholder:text-neutral-400 focus:border-[#9D7A26] focus:outline-none focus:ring-2 focus:ring-[#9D7A26]/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-black"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-black py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#9D7A26]"
          >
            Sign in
          </button>
        </form>

        {/* Subtle account helper for quick demo testing */}
        <div className="mt-6 rounded-2xl border border-neutral-200 bg-[#FAF9F6] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-neutral-500">
            Active Staff Usernames
          </p>
          <div className="mt-2.5 space-y-1.5">
            {staffAccounts.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setIdentifier(s.username);
                  setPassword("");
                  setError(null);
                }}
                className="flex w-full items-center justify-between rounded-lg px-2 py-1 text-left text-xs transition-colors hover:bg-white"
              >
                <span className="font-mono font-medium text-black">@{s.username}</span>
                <span className="text-neutral-500">{s.role}</span>
              </button>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-neutral-400">
            Default passwords follow <span className="font-mono">Role@2026</span> until changed by
            an Administrator in Team &amp; Roles.
          </p>
        </div>
      </div>
    </div>
  );
}
