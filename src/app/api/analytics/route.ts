import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { monthKey, monthLabel, percentChange } from "@/lib/utils";

export const dynamic = "force-dynamic";

/** Admin: all numbers for the analytics dashboards. */
export async function GET() {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Access denied." }, { status: 403 });

  try {
    const now = new Date();

    const [payments, expenses, members, notifications, recentMembers] = await Promise.all([
      prisma.payment.findMany({ include: { member: { include: { plan: true } } } }),
      prisma.expense.findMany(),
      prisma.member.findMany({ include: { payments: true } }),
      prisma.notification.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
      prisma.member.findMany({
        include: { user: true, plan: true },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
    ]);

    const successPayments = payments.filter((p) => p.status === "SUCCESS");
    const totalRevenue = successPayments.reduce((s, p) => s + p.amount, 0);
    const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
    const netProfit = totalRevenue - totalExpenses;

    // ---- Monthly series: last 8 months (oldest -> newest), ending with the current month ----
    const months: Date[] = [];
    for (let i = 7; i >= 0; i--) {
      months.push(new Date(now.getFullYear(), now.getMonth() - i, 1));
    }

    const monthly = months.map((m) => {
      const key = monthKey(m);
      const nextMonth = new Date(m.getFullYear(), m.getMonth() + 1, 1);
      const revenue = successPayments
        .filter((p) => p.createdAt >= m && p.createdAt < nextMonth)
        .reduce((s, p) => s + p.amount, 0);
      const expense = expenses
        .filter((e) => e.date >= m && e.date < nextMonth)
        .reduce((s, e) => s + e.amount, 0);
      const newMembers = members.filter((mem) => mem.createdAt >= m && mem.createdAt < nextMonth).length;
      return {
        key,
        month: monthLabel(m),
        revenue,
        expenses: expense,
        profit: revenue - expense,
        newMembers,
      };
    });

    // ---- KPI cards ----
    const totalMembers = members.length;
    const activeMembers = members.filter(
      (m) => m.status === "ACTIVE" && m.expiryDate >= now
    ).length;
    const churnedMembers = members.filter(
      (m) => m.status === "EXPIRED" || m.status === "CANCELLED" || (m.status !== "PENDING" && m.expiryDate < now)
    ).length;
    const churnRate = totalMembers ? Math.round((churnedMembers / totalMembers) * 1000) / 10 : 0;

    const paidMembers = members.filter((m) => m.payments.some((p) => p.status === "SUCCESS")).length;
    const unpaidMembers = totalMembers - paidMembers; // no successful payment yet (pending / left to pay)
    const pendingAmount = members.reduce((sum, m) => {
      const pending = m.payments.filter((p) => p.status === "PENDING").reduce((s, p) => s + p.amount, 0);
      return sum + pending;
    }, 0);

    const avgRevenuePerMember = totalMembers ? Math.round(totalRevenue / totalMembers) : 0;

    // ---- Revenue by plan type / plan name ----
    const byPlanMap = new Map<string, number>();
    for (const p of successPayments) {
      const label = p.member.plan.name;
      byPlanMap.set(label, (byPlanMap.get(label) ?? 0) + p.amount);
    }
    const revenueByPlan = Array.from(byPlanMap.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    // ---- Month-over-month comparison (current month vs previous month) ----
    const cur = monthly[monthly.length - 1];
    const prev = monthly[monthly.length - 2] ?? {
      month: "—",
      revenue: 0,
      expenses: 0,
      profit: 0,
      newMembers: 0,
    };
    const mom = {
      currentMonth: cur.month,
      previousMonth: prev.month,
      revenue: { current: cur.revenue, previous: prev.revenue, change: percentChange(cur.revenue, prev.revenue) },
      expenses: {
        current: cur.expenses,
        previous: prev.expenses,
        change: percentChange(cur.expenses, prev.expenses),
      },
      profit: { current: cur.profit, previous: prev.profit, change: percentChange(cur.profit, prev.profit) },
      newMembers: {
        current: cur.newMembers,
        previous: prev.newMembers,
        change: percentChange(cur.newMembers, prev.newMembers),
      },
    };

    return NextResponse.json({
      kpis: {
        totalRevenue,
        totalExpenses,
        netProfit,
        activeMembers,
        totalMembers,
        churnRate,
        churnedMembers,
        avgRevenuePerMember,
        paidMembers,
        unpaidMembers,
        pendingAmount,
      },
      monthly,
      revenueByPlan,
      mom,
      notifications: notifications.map((n) => ({
        id: n.id,
        channel: n.channel,
        to: n.to,
        body: n.body,
        status: n.status,
        createdAt: n.createdAt.toISOString(),
      })),
      recentMembers: recentMembers.map((m) => ({
        id: m.id,
        name: m.user.name,
        plan: m.plan.name,
        status: m.status,
        joinDate: m.joinDate.toISOString(),
      })),
    });
  } catch (err) {
    console.error("[analytics]", err);
    return NextResponse.json({ error: "Could not load analytics." }, { status: 500 });
  }
}
