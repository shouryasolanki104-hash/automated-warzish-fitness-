import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

const CATEGORIES = ["Rent", "Salaries", "Equipment", "Utilities", "Marketing", "Maintenance", "Other"];

export async function GET() {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Access denied." }, { status: 403 });

  try {
    const expenses = await prisma.expense.findMany({ orderBy: { date: "desc" } });
    const total = expenses.reduce((s, e) => s + e.amount, 0);
    return NextResponse.json({
      items: expenses.map((e) => ({
        id: e.id,
        title: e.title,
        amount: e.amount,
        category: e.category,
        date: e.date.toISOString(),
      })),
      total,
    });
  } catch (err) {
    console.error("[expenses:GET]", err);
    return NextResponse.json({ error: "Could not load expenses." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Access denied." }, { status: 403 });

  try {
    const body = (await req.json()) as {
      title?: string;
      amount?: number | string;
      category?: string;
      date?: string;
    };

    const title = (body.title ?? "").trim();
    const amount = Math.round(Number(body.amount));
    const category = CATEGORIES.includes(body.category ?? "") ? body.category! : "Other";
    const date = body.date ? new Date(body.date) : new Date();

    if (title.length < 2) return NextResponse.json({ error: "Enter an expense title." }, { status: 400 });
    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json({ error: "Enter a valid amount greater than 0." }, { status: 400 });
    }
    if (Number.isNaN(date.getTime())) {
      return NextResponse.json({ error: "Enter a valid date." }, { status: 400 });
    }

    const created = await prisma.expense.create({ data: { title, amount, category, date } });
    return NextResponse.json(
      {
        item: {
          id: created.id,
          title: created.title,
          amount: created.amount,
          category: created.category,
          date: created.date.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[expenses:POST]", err);
    return NextResponse.json({ error: "Could not save the expense." }, { status: 500 });
  }
}
