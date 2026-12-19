import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

const CATEGORIES = ["Rent", "Salaries", "Equipment", "Utilities", "Marketing", "Maintenance", "Other"];

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Access denied." }, { status: 403 });

  try {
    const body = (await req.json()) as {
      title?: string;
      amount?: number | string;
      category?: string;
      date?: string;
    };

    const existing = await prisma.expense.findUnique({ where: { id: params.id } });
    if (!existing) return NextResponse.json({ error: "Expense not found." }, { status: 404 });

    const title = (body.title ?? existing.title).trim();
    const amount = body.amount !== undefined ? Math.round(Number(body.amount)) : existing.amount;
    const category = CATEGORIES.includes(body.category ?? "") ? body.category! : existing.category;
    const date = body.date ? new Date(body.date) : existing.date;

    if (title.length < 2) return NextResponse.json({ error: "Enter an expense title." }, { status: 400 });
    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json({ error: "Enter a valid amount greater than 0." }, { status: 400 });
    }
    if (Number.isNaN(date.getTime())) {
      return NextResponse.json({ error: "Enter a valid date." }, { status: 400 });
    }

    const updated = await prisma.expense.update({
      where: { id: params.id },
      data: { title, amount, category, date },
    });

    return NextResponse.json({
      item: {
        id: updated.id,
        title: updated.title,
        amount: updated.amount,
        category: updated.category,
        date: updated.date.toISOString(),
      },
    });
  } catch (err) {
    console.error("[expenses:PUT]", err);
    return NextResponse.json({ error: "Could not update the expense." }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Access denied." }, { status: 403 });

  try {
    const existing = await prisma.expense.findUnique({ where: { id: params.id } });
    if (!existing) return NextResponse.json({ error: "Expense not found." }, { status: 404 });
    await prisma.expense.delete({ where: { id: params.id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[expenses:DELETE]", err);
    return NextResponse.json({ error: "Could not delete the expense." }, { status: 500 });
  }
}
