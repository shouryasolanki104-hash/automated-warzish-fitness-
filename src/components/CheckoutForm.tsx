"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import confetti from "canvas-confetti";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  Mail,
  MessageCircle,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react";
import { Button, Logo } from "@/components/ui";
import type { PublicPlan } from "@/lib/types";
import { formatDate, formatINR, isValidEmail } from "@/lib/utils";

type OrderResponse = {
  mock: boolean;
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
  error?: string;
};

type VerifyResponse = {
  ok?: boolean;
  error?: string;
  member?: {
    name: string;
    email: string;
    phone: string;
    plan: string;
    planSlug: string;
    amount: number;
    expiryDate: string;
    expiryLabel: string;
  };
  payment?: { id: string; amount: number; status: string; method: string; createdAt: string };
  message?: string;
  messageStatus?: string;
  demo?: boolean;
};

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void; on: (e: string, cb: () => void) => void };
  }
}

function loadRazorpayScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const existing = document.querySelector<HTMLScriptElement>('script[data-razorpay="1"]');
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("Could not load Razorpay checkout.")));
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.dataset.razorpay = "1";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Could not load Razorpay checkout. Check your connection."));
    document.body.appendChild(script);
  });
}

type RazorpayResult = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

export function CheckoutForm({ plan }: { plan: PublicPlan }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [processing, setProcessing] = useState(false);
  const [stage, setStage] = useState<"form" | "creating" | "paying" | "verifying">("form");
  const [error, setError] = useState("");
  const [result, setResult] = useState<VerifyResponse | null>(null);
  const [demoMode, setDemoMode] = useState(false);
  const confettiFired = useRef(false);

  useEffect(() => {
    if (result && !confettiFired.current) {
      confettiFired.current = true;
      const colors = ["#b8ff2c", "#ffffff", "#d4ff7a", "#7fbf00"];
      confetti({ particleCount: 120, spread: 80, origin: { y: 0.65 }, colors });
      setTimeout(() => confetti({ particleCount: 70, angle: 60, spread: 60, origin: { x: 0, y: 0.7 }, colors }), 200);
      setTimeout(() => confetti({ particleCount: 70, angle: 120, spread: 60, origin: { x: 1, y: 0.7 }, colors }), 350);
    }
  }, [result]);

  async function verify(payload: Record<string, unknown>): Promise<VerifyResponse> {
    const res = await fetch("/api/checkout/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as VerifyResponse;
    if (!res.ok || !data.ok) {
      throw new Error(data.error || "Could not confirm your payment. Please contact the gym.");
    }
    return data;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (name.trim().length < 2) return setError("Please enter your full name.");
    if (!isValidEmail(email)) return setError("Please enter a valid email address.");
    if (!/^[+\d][\d\s-]{7,15}$/.test(phone.trim())) return setError("Please enter a valid phone number.");
    if (password.length < 6) return setError("Password must be at least 6 characters.");

    setProcessing(true);
    try {
      // 1. Create the order (Razorpay order or demo order)
      setStage("creating");
      const orderRes = await fetch("/api/checkout/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId: plan.id }),
      });
      const order = (await orderRes.json()) as OrderResponse;
      if (!orderRes.ok) throw new Error(order.error || "Could not start the payment.");

      const base = {
        planId: plan.id,
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
      };

      let verified: VerifyResponse;

      if (order.mock) {
        // 2a. Demo payment mode (no Razorpay keys configured)
        setDemoMode(true);
        setStage("verifying");
        verified = await verify({ ...base, mock: true });
      } else {
        // 2b. Real Razorpay checkout
        setStage("paying");
        await loadRazorpayScript();

        const payment = await new Promise<RazorpayResult>((resolve, reject) => {
          if (!window.Razorpay) return reject(new Error("Payment gateway did not load."));
          const rzp = new window.Razorpay({
            key: order.keyId,
            amount: order.amount,
            currency: order.currency,
            name: "Warzish Fitness Club",
            description: `${plan.name} membership`,
            order_id: order.orderId,
            prefill: { name: name.trim(), email: email.trim(), contact: phone.trim() },
            notes: { planId: plan.id },
            theme: { color: "#b8ff2c", backdrop_color: "#050505" },
            modal: {
              ondismiss: () => reject(new Error("Payment was cancelled. You can try again when ready.")),
            },
            handler: (response: RazorpayResult) => resolve(response),
          });
          rzp.on("payment.failed", () => reject(new Error("Payment failed. Please try again or use another method.")));
          rzp.open();
        });

        setStage("verifying");
        verified = await verify({
          ...base,
          razorpay_order_id: payment.razorpay_order_id,
          razorpay_payment_id: payment.razorpay_payment_id,
          razorpay_signature: payment.razorpay_signature,
        });
      }

      // 3. Success: sign the member in so the dashboard opens directly
      setResult(verified);
      toast.success("Payment successful. Welcome to Warzish Gym!");
      try {
        await signIn("credentials", { redirect: false, email: email.trim().toLowerCase(), password });
        router.refresh();
      } catch {
        // auto sign-in is a convenience only
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Something went wrong. Please try again.";
      setError(message);
      toast.error(message);
    } finally {
      setProcessing(false);
      setStage("form");
    }
  }

  /* ------------------------------ Success screen ------------------------------ */
  if (result?.member) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-strong mx-auto w-full max-w-2xl p-7 sm:p-10"
      >
        <div className="flex flex-col items-center text-center">
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 14 }}
            className="flex h-20 w-20 items-center justify-center rounded-full bg-accent/15 text-accent"
          >
            <CheckCircle2 className="h-11 w-11" />
          </motion.span>
          <h1 className="mt-5 font-display text-3xl font-bold sm:text-4xl">You are in! 🎉</h1>
          <p className="mt-2 text-white/60">
            Thank you for joining Warzish Fitness Club, {result.member.name.split(" ")[0]}.
          </p>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <p className="text-xs uppercase tracking-wider text-white/45">Plan</p>
            <p className="mt-1 font-semibold">{result.member.plan}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <p className="text-xs uppercase tracking-wider text-white/45">Amount paid</p>
            <p className="mt-1 font-semibold text-accent">{formatINR(result.member.amount)}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <p className="text-xs uppercase tracking-wider text-white/45">Member</p>
            <p className="mt-1 font-semibold">{result.member.name}</p>
            <p className="text-xs text-white/45">{result.member.email}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <p className="text-xs uppercase tracking-wider text-white/45">Active until</p>
            <p className="mt-1 font-semibold">{formatDate(result.member.expiryDate)}</p>
          </div>
        </div>

        {/* Thank-you message preview */}
        <div className="mt-5 rounded-2xl border border-accent/25 bg-accent/[0.07] p-4">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent">
            <MessageCircle className="h-4 w-4" /> Thank-you message{" "}
            {result.messageStatus === "SENT"
              ? "sent on WhatsApp"
              : result.messageStatus === "FAILED"
                ? "queued (delivery failed, logged)"
                : "logged (dev mode)"}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-white/80">{result.message}</p>
        </div>

        <div className="mt-5 flex items-start gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs text-white/50">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          Your name, plan, amount and payment time are now visible in the admin panel.
          {result.demo && " This was a demo payment — no real money was charged."}
        </div>

        <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
          <Link href="/dashboard" className="btn-primary flex-1">
            Open My Dashboard
          </Link>
          <Link href="/home" className="btn-outline flex-1">
            Back to Home
          </Link>
        </div>
      </motion.div>
    );
  }

  /* -------------------------------- Checkout -------------------------------- */
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_380px]">
      {/* Form */}
      <form onSubmit={handleSubmit} className="glass-strong p-6 sm:p-8" noValidate>
        <div className="mb-6">
          <h2 className="font-display text-2xl font-bold">Your details</h2>
          <p className="mt-1 text-sm text-white/50">
            These details create your member account and send your receipt message.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label" htmlFor="co-name">
              Full name
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
              <input
                id="co-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Shourya Solanki"
                className="input-dark pl-10"
                autoComplete="name"
                required
              />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="co-email">
              Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
              <input
                id="co-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-dark pl-10"
                autoComplete="email"
                required
              />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="co-phone">
              Phone (WhatsApp)
            </label>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
              <input
                id="co-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="98765 43210"
                className="input-dark pl-10"
                autoComplete="tel"
                required
              />
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="co-password">
              Create a password (for your member dashboard)
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
              <input
                id="co-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="input-dark pl-10"
                autoComplete="new-password"
                required
              />
            </div>
            <p className="mt-1.5 text-xs text-white/40">
              Already a member? Use the same email and password to renew and extend your membership.
            </p>
          </div>
        </div>

        {error && (
          <p role="alert" className="mt-5 rounded-xl border border-red-400/25 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300">
            {error}
          </p>
        )}

        <Button type="submit" loading={processing} className="mt-6 w-full py-3.5 text-base">
          {!processing && <CreditCard className="h-4 w-4" />}
          {processing
            ? stage === "creating"
              ? "Creating secure order..."
              : stage === "paying"
                ? "Waiting for payment..."
                : "Confirming payment..."
            : `Pay ${formatINR(plan.price)} & Join`}
        </Button>

        <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-white/40">
          <ShieldCheck className="h-3.5 w-3.5 text-accent" />
          Secure payment. If Razorpay keys are not set, a safe demo payment is used.
        </p>
      </form>

      {/* Plan summary */}
      <aside className="glass-strong p-6 lg:sticky lg:top-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Order summary</p>
        <div className="mt-4 flex items-end justify-between gap-3">
          <div>
            <h3 className="font-display text-2xl font-bold">{plan.name}</h3>
            <p className="mt-0.5 text-xs text-white/45">
              {plan.durationDays === 1 ? "1 day access" : `${plan.durationDays} days access`}
            </p>
          </div>
          <p className="font-display text-3xl font-bold text-accent">{formatINR(plan.price)}</p>
        </div>
        {plan.tagline && <p className="mt-1 text-xs text-white/45">{plan.tagline}</p>}

        <ul className="mt-5 space-y-2.5 border-t border-white/10 pt-5">
          {plan.features.map((f) => (
            <li key={f} className="flex items-start gap-2 text-sm text-white/70">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              {f}
            </li>
          ))}
        </ul>

        <div className="mt-5 space-y-2 border-t border-white/10 pt-5 text-sm">
          <div className="flex justify-between text-white/55">
            <span>Plan price</span>
            <span>{formatINR(plan.price)}</span>
          </div>
          <div className="flex justify-between text-white/55">
            <span>Duration</span>
            <span>{plan.durationDays} days</span>
          </div>
          <div className="flex justify-between pt-2 font-semibold">
            <span>Total payable</span>
            <span className="text-accent">{formatINR(plan.price)}</span>
          </div>
        </div>

        <p className="mt-5 text-xs leading-relaxed text-white/40">
          Cafeteria bill is not included in any plan. After payment, you get a thank-you message with
          your expiry date.
        </p>

        <Link href="/pricing" className="btn-ghost mt-4 w-full justify-start px-0 text-xs">
          <ArrowLeft className="h-3.5 w-3.5" /> Change plan
        </Link>
      </aside>
    </div>
  );
}
