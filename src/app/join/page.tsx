import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { toPublicPlan } from "@/lib/data";
import { CheckoutForm } from "@/components/CheckoutForm";
import { Footer } from "@/components/landing/Sections";
import { Logo } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function JoinPage({
  searchParams,
}: {
  searchParams: { plan?: string };
}) {
  const slug = (searchParams.plan || "monthly").toLowerCase();
  const row = await prisma.plan.findUnique({ where: { slug } });
  const plan = row && row.active ? toPublicPlan(row) : null;

  return (
    <main className="relative min-h-screen overflow-hidden bg-black">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute -left-40 top-0 h-[30rem] w-[30rem] animate-blob rounded-full bg-accent/15 blur-[130px]" />
        <div className="absolute bottom-0 right-0 h-[26rem] w-[26rem] animate-blob rounded-full bg-emerald-400/10 blur-[120px] [animation-delay:4s]" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-5 pb-24 pt-8 sm:px-8">
        <div className="flex items-center justify-between">
          <Link href="/home" aria-label="Warzish Fitness Club home">
            <Logo />
          </Link>
          <Link href="/" className="btn-ghost text-xs">
            Member sign in
          </Link>
        </div>

        <div className="mt-10 mb-8">
          <Link
            href="/pricing"
            className="inline-flex items-center gap-1.5 text-sm text-white/50 transition hover:text-accent"
          >
            <ArrowLeft className="h-4 w-4" /> All plans
          </Link>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Join <span className="text-accent">Warzish Gym</span>
          </h1>
          <p className="mt-2 text-white/55">
            Complete your details, pay online and your membership starts immediately.
          </p>
        </div>

        {plan && plan.price > 0 ? (
          <CheckoutForm plan={plan} />
        ) : (
          <div className="glass-strong mx-auto max-w-xl p-8 text-center">
            <h2 className="font-display text-2xl font-bold">This plan is not available online</h2>
            <p className="mt-2 text-sm text-white/55">
              {plan
                ? `The ${plan.name} price is on request. Call 074155 66680 or ask at the front desk.`
                : "We could not find that plan. Please choose a plan from the pricing page."}
            </p>
            <Link href="/pricing" className="btn-primary mt-6">
              View plans
            </Link>
          </div>
        )}
      </div>
      <Footer />
    </main>
  );
}
