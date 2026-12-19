import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { createRazorpayOrder, isRazorpayConfigured, publicKeyId } from "@/lib/razorpay";

export const dynamic = "force-dynamic";

/**
 * Creates a payment order for a plan.
 * With Razorpay keys -> real Razorpay order. Without keys -> DEMO order.
 */
export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { planId?: string };
    const planId = body.planId ?? "";

    const plan = await prisma.plan.findUnique({ where: { id: planId } });
    if (!plan || !plan.active) {
      return NextResponse.json({ error: "This plan is not available." }, { status: 404 });
    }
    if (plan.price <= 0) {
      return NextResponse.json(
        { error: "This plan is priced on request. Please call the gym at 074155 66680." },
        { status: 400 }
      );
    }

    if (!isRazorpayConfigured()) {
      // Demo checkout: simulates a successful gateway order
      return NextResponse.json({
        mock: true,
        orderId: "demo_" + crypto.randomUUID(),
        amount: plan.price * 100,
        currency: "INR",
        keyId: "",
        planName: plan.name,
        price: plan.price,
      });
    }

    const order = await createRazorpayOrder({
      amountInRupees: plan.price,
      receipt: `warzish_${plan.slug}_${Date.now()}`,
      notes: { planId: plan.id, planName: plan.name },
    });

    return NextResponse.json({
      mock: false,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: publicKeyId(),
      planName: plan.name,
      price: plan.price,
    });
  } catch (err) {
    console.error("[checkout/order]", err);
    const message = err instanceof Error ? err.message : "Could not start the payment.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
