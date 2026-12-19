import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { PLAN_TYPE_LABELS } from "@/lib/plans";

export const dynamic = "force-dynamic";

function serializePlan(p: {
  id: string;
  slug: string;
  name: string;
  price: number;
  durationDays: number;
  type: string;
  tagline: string | null;
  description: string | null;
  features: string | null;
  active: boolean;
  sortOrder: number;
}) {
  let features: string[] = [];
  try {
    features = p.features ? (JSON.parse(p.features) as string[]) : [];
  } catch {
    features = [];
  }
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    price: p.price,
    durationDays: p.durationDays,
    type: p.type,
    typeLabel: PLAN_TYPE_LABELS[p.type] ?? p.type,
    tagline: p.tagline ?? "",
    description: p.description ?? "",
    features,
    active: p.active,
    sortOrder: p.sortOrder,
  };
}

/** Public: active plans. Admin with ?all=1: all plans (including inactive). */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const all = searchParams.get("all") === "1";
    if (all) {
      const session = await requireAdmin();
      if (!session) return NextResponse.json({ error: "Access denied." }, { status: 403 });
    }
    const plans = await prisma.plan.findMany({
      where: all ? undefined : { active: true },
      orderBy: [{ sortOrder: "asc" }, { price: "asc" }],
    });
    return NextResponse.json({ items: plans.map(serializePlan) });
  } catch (err) {
    console.error("[plans:GET]", err);
    return NextResponse.json({ error: "Could not load plans." }, { status: 500 });
  }
}

/** Admin: create a plan. */
export async function POST(req: Request) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Access denied." }, { status: 403 });

  try {
    const body = (await req.json()) as {
      name?: string;
      slug?: string;
      price?: number | string;
      durationDays?: number | string;
      type?: string;
      tagline?: string;
      description?: string;
      active?: boolean;
    };

    const name = (body.name ?? "").trim();
    if (name.length < 2) return NextResponse.json({ error: "Enter a plan name." }, { status: 400 });

    const price = Math.round(Number(body.price ?? 0));
    const durationDays = Math.round(Number(body.durationDays ?? 30));
    if (!Number.isFinite(price) || price < 0) {
      return NextResponse.json({ error: "Enter a valid price (0 = on request)." }, { status: 400 });
    }
    if (!Number.isFinite(durationDays) || durationDays < 1) {
      return NextResponse.json({ error: "Duration must be at least 1 day." }, { status: 400 });
    }

    const type = PLAN_TYPE_LABELS[body.type ?? ""] ? body.type! : "MEMBERSHIP";
    const slug =
      (body.slug ?? "").trim() ||
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") ||
      "plan-" + Date.now();

    const existingSlug = await prisma.plan.findUnique({ where: { slug } });
    if (existingSlug) {
      return NextResponse.json({ error: "A plan with this slug already exists." }, { status: 409 });
    }

    const count = await prisma.plan.count();
    const created = await prisma.plan.create({
      data: {
        name,
        slug,
        price,
        durationDays,
        type,
        tagline: (body.tagline ?? "").trim() || null,
        description: (body.description ?? "").trim() || null,
        active: body.active !== false,
        sortOrder: count + 1,
      },
    });

    return NextResponse.json({ item: serializePlan(created) }, { status: 201 });
  } catch (err) {
    console.error("[plans:POST]", err);
    return NextResponse.json({ error: "Could not create the plan." }, { status: 500 });
  }
}
