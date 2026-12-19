import type { Prisma } from "@prisma/client";

/** Builds the Prisma where-clause for payment date-range + status filters. */
export function buildPaymentWhere(params: URLSearchParams): Prisma.PaymentWhereInput {
  const from = params.get("from");
  const to = params.get("to");
  const status = params.get("status");

  const where: Prisma.PaymentWhereInput = {};
  if (status) where.status = status;
  if (from || to) {
    const gte = from ? new Date(from + "T00:00:00") : undefined;
    const lte = to ? new Date(to + "T23:59:59.999") : undefined;
    if (gte && lte) where.createdAt = { gte, lte };
    else if (gte) where.createdAt = { gte };
    else if (lte) where.createdAt = { lte };
  }
  return where;
}
