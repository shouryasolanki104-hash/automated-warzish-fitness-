import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { PLAN_TYPE_LABELS } from "@/lib/plans";

export const dynamic = "force-dynamic";

/** Admin: update a plan (name, price, duration, tagline, active, ...). */
export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Access denied." }, { status: 403 });

  try {
    const existing = await prisma.plan.findUnique({ where: { id: params.id } });
    if (!existing) return NextResponse.json({ error: "Plan not found." }, { status: 404 });

    const body = (await req.json()) as {
      name?: string;
      price?: number | string;
      durationDays?: number | string;
      type?: string;
      tagline?: string;
      description?: string;
      active?: boolean;
    };

    const name = body.name !== undefined ? body.name.trim() : existing.name;
    if (name.length < 2) return NextResponse.json({ error: "Enter a plan name." }, { status: 400 });

    const price = body.price !== undefined ? Math.round(Number(body.price)) : existing.price;
    const durationDays =
      body.durationDays !== undefined ? Math.round(Number(body.durationDays)) : existing.durationDays;

    if (!Number.isFinite(price) || price < 0) {
      return NextResponse.json({ error: "Enter a valid price (0 = on request)." }, { status: 400 });
    }
    if (!Number.isFinite(durationDays) || durationDays < 1) {
      return NextResponse.json({ error: "Duration must be at least 1 day." }, { status: 400 });
    }

    const updated = await prisma.plan.update({
      where: { id: params.id },
      data: {
        name,
        price,
        durationDays,
        type: PLAN_TYPE_LABELS[body.type ?? ""] ? body.type! : existing.type,
        tagline: body.tagline !== undefined ? body.tagline.trim() || null : existing.tagline,
        description:
          body.description !== undefined ? body.description.trim() || null : existing.description,
        active: typeof body.active === "boolean" ? body.active : existing.active,
      },
    });

    return NextResponse.json({
      item: {
        id: updated.id,
        slug: updated.slug,
        name: updated.name,
        price: updated.price,
        durationDays: updated.durationDays,
        type: updated.type,
        typeLabel: PLAN_TYPE_LABELS[updated.type] ?? updated.type,
        tagline: updated.tagline ?? "",
        description: updated.description ?? "",
        active: updated.active,
        sortOrder: updated.sortOrder,
      },
    });
  } catch (err) {
    console.error("[plans:PUT]", err);
    return NextResponse.json({ error: "Could not update the plan." }, { status: 500 });
  }
}

/** Admin: delete a plan that has no members (otherwise deactivate it instead). */
export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Access denied." }, { status: 403 });

  try {
    const existing = await prisma.plan.findUnique({ where: { id: params.id } });
    if (!existing) return NextResponse.json({ error: "Plan not found." }, { status: 404 });
    await prisma.plan.delete({ where: { id: params.id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2003") {
      return NextResponse.json(
        { error: "This plan has members. Turn it off (inactive) instead of deleting it." },
        { status: 409 }
      );
    }
    console.error("[plans:DELETE]", err);
    return NextResponse.json({ error: "Could not delete the plan." }, { status: 500 });
  }
}
