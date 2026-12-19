import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { buildPaymentWhere } from "@/lib/payments";

export const dynamic = "force-dynamic";

/** Admin: full payment ledger with date-range + status filters. */
export async function GET(req: Request) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Access denied." }, { status: 403 });

  try {
    const { searchParams } = new URL(req.url);
    const where = buildPaymentWhere(searchParams);
    const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);
    const pageSize = Math.min(100, Math.max(5, Number(searchParams.get("pageSize") ?? "10") || 10));

    const [payments, total, aggregate] = await Promise.all([
      prisma.payment.findMany({
        where,
        include: { member: { include: { user: true, plan: true } } },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.payment.count({ where }),
      prisma.payment.aggregate({ where, _sum: { amount: true } }),
    ]);

    return NextResponse.json({
      items: payments.map((p) => ({
        id: p.id,
        memberId: p.memberId,
        memberName: p.member.user.name,
        email: p.member.user.email,
        plan: p.member.plan.name,
        amount: p.amount,
        status: p.status,
        method: p.method,
        reference: p.reference ?? "—",
        createdAt: p.createdAt.toISOString(),
      })),
      total,
      totalAmount: aggregate._sum.amount ?? 0,
      page,
      pageSize,
    });
  } catch (err) {
    console.error("[payments]", err);
    return NextResponse.json({ error: "Could not load payments." }, { status: 500 });
  }
}
