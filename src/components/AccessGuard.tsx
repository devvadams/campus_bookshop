"use client";

import Link from "next/link";
import { Lock } from "lucide-react";
import { useBookshop } from "@/context/BookshopContext";
import { ROLE_SUMMARY, type Permission } from "@/lib/rbac";

export function AccessGuard({
  permission,
  pageTitle,
  children,
}: {
  permission: Permission;
  pageTitle: string;
  children: React.ReactNode;
}) {
  const { can, activeRole } = useBookshop();

  if (can(permission)) {
    return <>{children}</>;
  }

  const fallbackHref = ROLE_SUMMARY[activeRole].defaultHome;

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-neutral-200 bg-white text-black">
        <Lock className="h-5 w-5" />
      </div>
      <h1 className="mt-5 text-xl font-semibold tracking-tight text-black">
        Access restricted
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-neutral-500">
        Your current role (<span className="font-medium text-black">{activeRole}</span>) does
        not include permission to open <span className="font-medium text-black">{pageTitle}</span>.
        Sign in with an authorised account or switch roles from the account menu.
      </p>
      <Link
        href={fallbackHref}
        className="mt-6 rounded-xl bg-black px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#9D7A26]"
      >
        Go to allowed workspace
      </Link>
    </div>
  );
}
