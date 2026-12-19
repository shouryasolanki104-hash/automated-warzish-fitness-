import { prisma } from "./prisma";
import { PLAN_TYPE_LABELS } from "./plans";
import type { PublicPlan } from "./types";

type PlanRow = {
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
};

export function toPublicPlan(p: PlanRow): PublicPlan {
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

/** Active plans for public pages (landing, pricing, checkout). */
export async function getPublicPlans(): Promise<PublicPlan[]> {
  const plans = await prisma.plan.findMany({
    where: { active: true },
    orderBy: [{ sortOrder: "asc" }, { price: "asc" }],
  });
  return plans.map(toPublicPlan);
}
