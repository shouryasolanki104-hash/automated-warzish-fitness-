import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** Admin: searchable, sortable, paginated member list. */
export async function GET(req: Request) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Access denied." }, { status: 403 });

  try {
    const { searchParams } = new URL(req.url);
    const search = (searchParams.get("search") ?? "").toLowerCase().trim();
    const sort = searchParams.get("sort") ?? "joinDate";
    const order = searchParams.get("order") === "asc" ? "asc" : "desc";
    const statusFilter = searchParams.get("status") ?? "";
    const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);
    const pageSize = Math.min(50, Math.max(5, Number(searchParams.get("pageSize") ?? "10") || 10));

    const members = await prisma.member.findMany({
      include: {
        user: true,
        plan: true,
        payments: { orderBy: { createdAt: "desc" } },
      },
    });

    let rows = members.map((m) => {
      const lastPayment = m.payments[0] ?? null;
      const totalPaid = m.payments
        .filter((p) => p.status === "SUCCESS")
        .reduce((sum, p) => sum + p.amount, 0);
      const hasPending = m.payments.some((p) => p.status === "PENDING");
      const hasSuccess = m.payments.some((p) => p.status === "SUCCESS");

      let paymentStatus: "PAID" | "PENDING" | "UNPAID" = "UNPAID";
      if (lastPayment?.status === "SUCCESS") paymentStatus = "PAID";
      else if (lastPayment?.status === "PENDING" || hasPending) paymentStatus = "PENDING";

      return {
        id: m.id,
        name: m.user.name,
        email: m.user.email,
        phone: m.user.phone ?? "—",
        plan: m.plan.name,
        planSlug: m.plan.slug,
        joinDate: m.joinDate.toISOString(),
        expiryDate: m.expiryDate.toISOString(),
        status: m.status,
        paymentStatus,
        totalPaid,
        hasSuccess,
        lastPaymentAt: lastPayment ? lastPayment.createdAt.toISOString() : null,
        payments: m.payments.map((p) => ({
          id: p.id,
          amount: p.amount,
          status: p.status,
          method: p.method,
          createdAt: p.createdAt.toISOString(),
        })),
      };
    });

    if (statusFilter) rows = rows.filter((r) => r.status === statusFilter);
    if (search) {
      rows = rows.filter((r) =>
        [r.name, r.email, r.phone, r.plan].some((v) => v.toLowerCase().includes(search))
      );
    }

    const sortKey = sort as keyof (typeof rows)[number];
    rows.sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      let cmp = 0;
      if (typeof av === "number" && typeof bv === "number") cmp = av - bv;
      else cmp = String(av ?? "").localeCompare(String(bv ?? ""));
      return order === "asc" ? cmp : -cmp;
    });

    const total = rows.length;
    const start = (page - 1) * pageSize;
    const items = rows.slice(start, start + pageSize);

    return NextResponse.json({ items, total, page, pageSize });
  } catch (err) {
    console.error("[members]", err);
    return NextResponse.json({ error: "Could not load members." }, { status: 500 });
  }
}
