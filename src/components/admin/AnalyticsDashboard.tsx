"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  IndianRupee,
  Percent,
  PiggyBank,
  Receipt,
  RefreshCw,
  TrendingUp,
  UserCheck,
  UserMinus,
  Users,
  Wallet,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge, Button, Skeleton } from "@/components/ui";
import { formatDate, formatINR, formatDateTime } from "@/lib/utils";

type Analytics = {
  kpis: {
    totalRevenue: number;
    totalExpenses: number;
    netProfit: number;
    activeMembers: number;
    totalMembers: number;
    churnRate: number;
    churnedMembers: number;
    avgRevenuePerMember: number;
    paidMembers: number;
    unpaidMembers: number;
    pendingAmount: number;
  };
  monthly: { key: string; month: string; revenue: number; expenses: number; profit: number; newMembers: number }[];
  revenueByPlan: { name: string; value: number }[];
  mom: {
    currentMonth: string;
    previousMonth: string;
    revenue: { current: number; previous: number; change: number };
    expenses: { current: number; previous: number; change: number };
    profit: { current: number; previous: number; change: number };
    newMembers: { current: number; previous: number; change: number };
  };
  notifications: { id: string; channel: string; to: string; body: string; status: string; createdAt: string }[];
  recentMembers: { id: string; name: string; plan: string; status: string; joinDate: string }[];
};

const PIE_COLORS = ["#b8ff2c", "#7fbf00", "#d4ff7a", "#4ade80", "#38bdf8", "#facc15", "#f472b6", "#a78bfa"];

const tooltipStyle = {
  background: "#121216",
  border: "1px solid rgba(255,255,255,0.12)",
  borderRadius: 12,
  color: "#fff",
  fontSize: 12,
};

function inrTooltip(value: number | string) {
  return formatINR(Number(value));
}

export function AnalyticsDashboard() {
  const [data, setData] = useState<Analytics | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch("/api/analytics", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not load analytics.");
      setData(json as Analytics);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load analytics.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(() => load(true), 15000); // live refresh: new payments show up fast
    return () => clearInterval(t);
  }, [load]);

  if (loading && !data) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Skeleton className="h-80" />
          <Skeleton className="h-80" />
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="glass-strong p-8 text-center">
        <p className="text-sm text-red-300">{error}</p>
        <Button onClick={() => load()} className="mt-4">
          <RefreshCw className="h-4 w-4" /> Try again
        </Button>
      </div>
    );
  }

  if (!data) return null;
  const { kpis, monthly, revenueByPlan, mom, notifications, recentMembers } = data;

  const kpiCards = [
    {
      label: "Total Revenue",
      value: formatINR(kpis.totalRevenue),
      sub: "All successful payments",
      icon: IndianRupee,
      tone: "text-accent",
    },
    {
      label: "Total Expenses",
      value: formatINR(kpis.totalExpenses),
      sub: "Rent, salaries, utilities...",
      icon: Receipt,
      tone: "text-red-300",
    },
    {
      label: "Net Profit",
      value: formatINR(kpis.netProfit),
      sub: kpis.netProfit >= 0 ? "In profit" : "In loss",
      icon: PiggyBank,
      tone: kpis.netProfit >= 0 ? "text-emerald-300" : "text-red-300",
    },
    {
      label: "Active Members",
      value: String(kpis.activeMembers),
      sub: `of ${kpis.totalMembers} total members`,
      icon: UserCheck,
      tone: "text-accent",
    },
    {
      label: "Paid Members",
      value: String(kpis.paidMembers),
      sub: "At least one successful payment",
      icon: Wallet,
      tone: "text-emerald-300",
    },
    {
      label: "Not Paid / Left to Pay",
      value: String(kpis.unpaidMembers),
      sub: kpis.pendingAmount > 0 ? `${formatINR(kpis.pendingAmount)} pending` : "No pending dues",
      icon: UserMinus,
      tone: kpis.unpaidMembers > 0 ? "text-amber-300" : "text-white",
    },
    {
      label: "Churn Rate",
      value: `${kpis.churnRate}%`,
      sub: `${kpis.churnedMembers} expired or cancelled`,
      icon: Percent,
      tone: "text-amber-300",
    },
    {
      label: "Avg Revenue / Member",
      value: formatINR(kpis.avgRevenuePerMember),
      sub: `Across ${kpis.totalMembers} members`,
      icon: TrendingUp,
      tone: "text-accent",
    },
  ];

  const momCards: {
    label: string;
    data: { current: number; previous: number; change: number };
    icon: typeof TrendingUp;
    upIsGood: boolean;
    format: (v: number) => string;
  }[] = [
    { label: "Revenue", data: mom.revenue, icon: IndianRupee, upIsGood: true, format: formatINR },
    { label: "Expenses", data: mom.expenses, icon: Receipt, upIsGood: false, format: formatINR },
    { label: "Profit", data: mom.profit, icon: PiggyBank, upIsGood: true, format: formatINR },
    { label: "New Members", data: mom.newMembers, icon: Users, upIsGood: true, format: (v) => String(v) },
  ];

  return (
    <div className="space-y-6">
      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((k) => (
          <div key={k.label} className="glass p-5 transition hover:border-accent/25 hover:bg-white/[0.055]">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-white/45">{k.label}</p>
              <k.icon className={`h-4 w-4 ${k.tone}`} />
            </div>
            <p className={`mt-2.5 font-display text-3xl font-bold tracking-tight ${k.tone}`}>{k.value}</p>
            <p className="mt-1 text-xs text-white/45">{k.sub}</p>
          </div>
        ))}
      </div>

      {/* Month-over-month comparison */}
      <div className="glass-strong p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold">Month-over-month</h2>
            <p className="text-xs text-white/45">
              {mom.currentMonth} compared with {mom.previousMonth}
            </p>
          </div>
          <span className="chip">Auto-refreshes every 15s</span>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {momCards.map((c) => {
            const up = c.data.change >= 0;
            const good = up === c.upIsGood;
            const Arrow = up ? ArrowUpRight : ArrowDownRight;
            return (
              <div key={c.label} className="rounded-2xl border border-white/10 bg-white/[0.035] p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-white/50">{c.label}</p>
                  <span
                    className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      good ? "bg-emerald-400/15 text-emerald-300" : "bg-red-400/15 text-red-300"
                    }`}
                  >
                    <Arrow className="h-3.5 w-3.5" />
                    {Math.abs(c.data.change)}%
                  </span>
                </div>
                <p className="mt-2 font-display text-2xl font-bold">{c.format(c.data.current)}</p>
                <p className="mt-0.5 text-xs text-white/40">
                  Previous month: {c.format(c.data.previous)}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Revenue vs Expenses + Profit/Loss */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="glass-strong p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold">Revenue vs Expenses</h2>
          <p className="text-xs text-white/45">Monthly comparison of money in and money out</p>
          <div className="mt-4 h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthly} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: "rgba(255,255,255,0.5)", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fill: "rgba(255,255,255,0.5)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) => `₹${Math.round(v / 1000)}k`}
                />
                <Tooltip contentStyle={tooltipStyle} formatter={inrTooltip} labelStyle={{ color: "#fff" }} />
                <Legend wrapperStyle={{ fontSize: 12, color: "#fff" }} />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke="#b8ff2c"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: "#b8ff2c", strokeWidth: 0 }}
                  activeDot={{ r: 5 }}
                  animationDuration={500}
                />
                <Line
                  type="monotone"
                  dataKey="expenses"
                  name="Expenses"
                  stroke="#f87171"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: "#f87171", strokeWidth: 0 }}
                  activeDot={{ r: 5 }}
                  animationDuration={500}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-strong p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold">Profit / Loss</h2>
          <p className="text-xs text-white/45">Green = profit month, red = loss month</p>
          <div className="mt-4 h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: "rgba(255,255,255,0.5)", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fill: "rgba(255,255,255,0.5)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) => `₹${Math.round(v / 1000)}k`}
                />
                <Tooltip contentStyle={tooltipStyle} formatter={inrTooltip} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
                <Bar dataKey="profit" name="Profit / Loss" radius={[8, 8, 0, 0]} animationDuration={500}>
                  {monthly.map((m) => (
                    <Cell key={m.key} fill={m.profit >= 0 ? "#34d399" : "#f87171"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Revenue by plan + Recent activity */}
      <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="glass-strong p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold">Revenue by plan</h2>
          <p className="text-xs text-white/45">Share of revenue from each membership plan</p>
          {revenueByPlan.length === 0 ? (
            <p className="mt-6 rounded-xl border border-white/10 bg-white/[0.03] p-6 text-center text-sm text-white/50">
              No payments yet.
            </p>
          ) : (
            <div className="mt-2 grid items-center gap-2 sm:grid-cols-[1fr_1fr]">
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={revenueByPlan}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={52}
                      outerRadius={86}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {revenueByPlan.map((entry, i) => (
                        <Cell key={entry.name} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} formatter={inrTooltip} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="space-y-2">
                {revenueByPlan.map((p, i) => (
                  <li key={p.name} className="flex items-center justify-between gap-2 text-sm">
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ background: PIE_COLORS[i % PIE_COLORS.length] }}
                      />
                      <span className="truncate text-white/70">{p.name}</span>
                    </span>
                    <span className="shrink-0 font-semibold">{formatINR(p.value)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="glass-strong p-5 sm:p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold">
            <Bell className="h-4 w-4 text-accent" /> Thank-you messages
          </h2>
          <p className="text-xs text-white/45">Sent automatically after each successful payment</p>
          {notifications.length === 0 ? (
            <p className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-5 text-sm text-white/50">
              No messages yet. Complete a checkout to see the thank-you message logged here.
            </p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {notifications.map((n) => (
                <li key={n.id} className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-white/80">{n.to}</p>
                    <div className="flex items-center gap-2">
                      <Badge
                        tone={
                          n.status === "SENT" ? "success" : n.status === "FAILED" ? "danger" : "warning"
                        }
                      >
                        {n.status === "LOGGED" ? "DEV LOG" : n.status}
                      </Badge>
                      <span className="text-[11px] text-white/40">{formatDateTime(n.createdAt)}</span>
                    </div>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/55">{n.body}</p>
                </li>
              ))}
            </ul>
          )}

          <h2 className="mt-6 font-display text-lg font-bold">Latest members</h2>
          <ul className="mt-3 divide-y divide-white/5">
            {recentMembers.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-medium">{m.name}</p>
                  <p className="text-xs text-white/40">
                    {m.plan} · joined {formatDate(m.joinDate)}
                  </p>
                </div>
                <Badge
                  tone={m.status === "ACTIVE" ? "success" : m.status === "PENDING" ? "warning" : "danger"}
                >
                  {m.status}
                </Badge>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
