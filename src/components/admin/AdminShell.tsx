"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  CreditCard,
  ExternalLink,
  LayoutDashboard,
  ListChecks,
  Receipt,
  Users,
} from "lucide-react";
import { Logo } from "@/components/ui";
import { SignOutButton } from "@/components/SignOutButton";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/members", label: "Members", icon: Users },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/admin/expenses", label: "Expenses", icon: Receipt },
  { href: "/admin/plans", label: "Plans", icon: ListChecks },
];

export function AdminShell({
  children,
  adminName,
}: {
  children: React.ReactNode;
  adminName: string;
}) {
  const pathname = usePathname();

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");

  return (
    <div className="relative min-h-screen bg-black">
      <div className="pointer-events-none fixed inset-0" aria-hidden>
        <div className="absolute -left-40 top-0 h-[26rem] w-[26rem] rounded-full bg-accent/[0.07] blur-[130px]" />
        <div className="absolute bottom-0 right-0 h-[22rem] w-[22rem] rounded-full bg-emerald-400/[0.05] blur-[120px]" />
      </div>

      {/* Sidebar (desktop) */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-white/10 bg-ink-900/90 backdrop-blur-xl lg:flex">
        <div className="flex h-16 items-center border-b border-white/10 px-5">
          <Link href="/admin" aria-label="Admin home">
            <Logo />
          </Link>
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition",
                isActive(n.href, n.exact)
                  ? "bg-accent text-black shadow-glow-sm"
                  : "text-white/60 hover:bg-white/[0.06] hover:text-white"
              )}
            >
              <n.icon className="h-4 w-4" />
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="space-y-1 border-t border-white/10 p-3">
          <Link
            href="/home"
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm text-white/60 transition hover:bg-white/[0.06] hover:text-white"
          >
            <ExternalLink className="h-4 w-4" /> View website
          </Link>
          <div className="flex items-center justify-between rounded-xl px-3.5 py-2">
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white/80">{adminName}</p>
              <p className="text-[11px] text-accent">ADMIN</p>
            </div>
          </div>
          <SignOutButton className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm text-white/60 transition hover:bg-red-500/10 hover:text-red-300" />
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 border-b border-white/10 bg-black/85 backdrop-blur-xl lg:hidden">
        <div className="flex h-14 items-center justify-between px-4">
          <Link href="/admin">
            <Logo compact />
          </Link>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Admin</p>
          <SignOutButton className="rounded-lg px-2 py-1.5 text-xs text-white/60 transition hover:bg-white/10 hover:text-white" />
        </div>
        <div className="flex gap-1 overflow-x-auto px-3 pb-2">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={cn(
                "shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition",
                isActive(n.href, n.exact)
                  ? "bg-accent text-black"
                  : "bg-white/[0.05] text-white/60 hover:text-white"
              )}
            >
              {n.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="relative z-10 lg:pl-60">
        <div className="mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6 lg:px-8 lg:pt-8">{children}</div>
      </div>
    </div>
  );
}
