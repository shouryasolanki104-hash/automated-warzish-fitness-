import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { buildPaymentWhere } from "@/lib/payments";

export const dynamic = "force-dynamic";

function csvCell(value: string | number) {
  const s = String(value);
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

/** Admin: CSV export of the (filtered) payment ledger. */
export async function GET(req: Request) {
  const session = await requireAdmin();
  if (!session) return new Response("Access denied.", { status: 403 });

  try {
    const { searchParams } = new URL(req.url);
    const where = buildPaymentWhere(searchParams);
    const payments = await prisma.payment.findMany({
      where,
      include: { member: { include: { user: true, plan: true } } },
      orderBy: { createdAt: "desc" },
    });

    const header = ["Date", "Member", "Email", "Plan", "Amount (INR)", "Status", "Method", "Reference"];
    const lines = [header.join(",")];
    for (const p of payments) {
      lines.push(
        [
          p.createdAt.toISOString(),
          p.member.user.name,
          p.member.user.email,
          p.member.plan.name,
          p.amount,
          p.status,
          p.method,
          p.reference ?? "",
        ]
          .map(csvCell)
          .join(",")
      );
    }

    const csv = "\uFEFF" + lines.join("\n");
    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="warzish-payments-${new Date()
          .toISOString()
          .slice(0, 10)}.csv"`,
      },
    });
  } catch (err) {
    console.error("[payments/export]", err);
    return new Response("Could not export payments.", { status: 500 });
  }
}
