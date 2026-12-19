import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { isRazorpayConfigured, verifyRazorpaySignature } from "@/lib/razorpay";
import { sendWelcomeMessage } from "@/lib/notify";
import { addDays, formatDate, isValidEmail } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Body = {
  planId?: string;
  name?: string;
  email?: string;
  phone?: string;
  password?: string;
  mock?: boolean;
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  razorpay_signature?: string;
};

/** Fetch a Razorpay order to confirm the paid amount matches the plan price. */
async function fetchRazorpayOrderAmount(orderId: string): Promise<number | null> {
  const keyId = process.env.RAZORPAY_KEY_ID!;
  const keySecret = process.env.RAZORPAY_KEY_SECRET!;
  const res = await fetch(`https://api.razorpay.com/v1/orders/${orderId}`, {
    headers: { Authorization: "Basic " + Buffer.from(`${keyId}:${keySecret}`).toString("base64") },
    cache: "no-store",
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { amount?: number; status?: string };
  return typeof data.amount === "number" ? data.amount : null;
}

/**
 * Closed loop step 2: after a successful payment,
 *  1. create / reuse the User (MEMBER)
 *  2. create or renew the Member record
 *  3. create the Payment record (SUCCESS)
 *  4. send the thank-you + payment-received message (Twilio or console log)
 *  5. log the notification for the admin panel
 */
export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Body;

    const name = (body.name ?? "").trim();
    const email = (body.email ?? "").toLowerCase().trim();
    const phone = (body.phone ?? "").trim();
    const password = body.password ?? "";
    const planId = body.planId ?? "";

    if (name.length < 2) return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
    if (!isValidEmail(email)) return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
    if (!/^[+\d][\d\s-]{7,15}$/.test(phone)) {
      return NextResponse.json({ error: "Please enter a valid phone number." }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });
    }

    const plan = await prisma.plan.findUnique({ where: { id: planId } });
    if (!plan || !plan.active || plan.price <= 0) {
      return NextResponse.json({ error: "This plan is not available." }, { status: 404 });
    }

    // ---- Payment verification ----
    const useMock = Boolean(body.mock) && !isRazorpayConfigured();
    let reference = "demo_payment";
    let method = "demo";

    if (!useMock) {
      if (!isRazorpayConfigured()) {
        return NextResponse.json({ error: "Payment gateway is not configured." }, { status: 400 });
      }
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;
      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return NextResponse.json({ error: "Payment details are missing." }, { status: 400 });
      }
      const valid = verifyRazorpaySignature({
        orderId: razorpay_order_id,
        paymentId: razorpay_payment_id,
        signature: razorpay_signature,
      });
      if (!valid) {
        return NextResponse.json({ error: "Payment signature verification failed." }, { status: 400 });
      }
      const orderAmount = await fetchRazorpayOrderAmount(razorpay_order_id);
      if (orderAmount === null || orderAmount !== plan.price * 100) {
        return NextResponse.json({ error: "Paid amount does not match the plan price." }, { status: 400 });
      }
      reference = razorpay_payment_id;
      method = "razorpay";
    }

    // ---- User: reuse the account (renewal) or create a new member account ----
    const existingUser = await prisma.user.findUnique({
      where: { email },
      include: { member: true },
    });

    let userId: string;
    if (existingUser) {
      const samePassword = await bcrypt.compare(password, existingUser.passwordHash);
      if (!samePassword) {
        return NextResponse.json(
          {
            error:
              "This email is already registered. Sign in with your existing password, or use a different email.",
          },
          { status: 409 }
        );
      }
      userId = existingUser.id;
    } else {
      const passwordHash = await bcrypt.hash(password, 10);
      const created = await prisma.user.create({
        data: { name, email, phone, passwordHash, role: "MEMBER" },
      });
      userId = created.id;
    }

    const now = new Date();
    const expiryDate = addDays(now, plan.durationDays);

    // ---- Member + Payment in one transaction ----
    const result = await prisma.$transaction(async (tx) => {
      const existingMember = await tx.member.findUnique({ where: { userId } });
      const member = existingMember
        ? await tx.member.update({
            where: { id: existingMember.id },
            data: {
              planId: plan.id,
              joinDate: now,
              expiryDate,
              status: "ACTIVE",
            },
          })
        : await tx.member.create({
            data: { userId, planId: plan.id, joinDate: now, expiryDate, status: "ACTIVE" },
          });

      const payment = await tx.payment.create({
        data: {
          memberId: member.id,
          amount: plan.price,
          status: "SUCCESS",
          method,
          reference,
          createdAt: now,
        },
      });

      // keep the user's name / phone fresh
      const user = await tx.user.update({
        where: { id: userId },
        data: { name, phone },
      });

      return { member, payment, user };
    });

    // ---- Thank-you message (Twilio adapter or dev console log) ----
    const notify = await sendWelcomeMessage({
      name,
      phone,
      amount: plan.price,
      planName: plan.name,
      expiryDate,
    });

    await prisma.notification.create({
      data: {
        channel: notify.channel,
        to: notify.to,
        body: notify.body,
        status: notify.status,
        providerId: notify.providerId,
      },
    });

    return NextResponse.json({
      ok: true,
      member: {
        id: result.member.id,
        name: result.user.name,
        email: result.user.email,
        phone: result.user.phone,
        plan: plan.name,
        planSlug: plan.slug,
        amount: plan.price,
        expiryDate: expiryDate.toISOString(),
        expiryLabel: formatDate(expiryDate),
      },
      payment: {
        id: result.payment.id,
        amount: result.payment.amount,
        status: result.payment.status,
        method: result.payment.method,
        createdAt: result.payment.createdAt.toISOString(),
      },
      message: notify.body,
      messageStatus: notify.status,
      demo: useMock,
    });
  } catch (err) {
    console.error("[checkout/verify]", err);
    return NextResponse.json(
      { error: "Payment was received but the membership could not be saved. Please contact the gym." },
      { status: 500 }
    );
  }
}
