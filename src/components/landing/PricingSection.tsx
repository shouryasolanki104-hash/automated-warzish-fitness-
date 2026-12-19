"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Check, Crown, Phone, Sparkles } from "lucide-react";
import type { PublicPlan } from "@/lib/types";
import { formatINR } from "@/lib/utils";

const POPULAR_SLUGS = new Set(["quarterly", "annual"]);

export function PricingSection({ plans }: { plans: PublicPlan[] }) {
  const memberships = plans.filter((p) => p.type !== "ADDON" && p.price > 0);
  const addons = plans.filter((p) => p.type === "ADDON");

  return (
    <section id="pricing" className="relative overflow-hidden py-24">
      <div
        className="pointer-events-none absolute left-1/2 top-0 h-96 w-[42rem] -translate-x-1/2 rounded-full bg-accent/10 blur-[120px]"
        aria-hidden
      />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="chip border-accent/30 bg-accent/10 text-accent">
            <Sparkles className="h-3.5 w-3.5" /> Membership
          </span>
          <h2 className="mt-5 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Choose your <span className="text-accent">plan</span>
          </h2>
          <p className="mt-4 text-white/55">
            Longer plans lower your monthly rate. Pick what suits you — your membership starts the
            moment payment succeeds.
          </p>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {memberships.map((plan, i) => {
            const popular = POPULAR_SLUGS.has(plan.slug);
            const perMonth = plan.durationDays > 1 ? Math.round(plan.price / (plan.durationDays / 30)) : null;
            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.45, delay: i * 0.07 }}
                whileHover={{ y: -8, rotateX: 2, rotateY: -1 }}
                style={{ transformPerspective: 900 }}
                className={`relative flex flex-col rounded-3xl border p-6 transition-shadow ${
                  popular
                    ? "border-accent/45 bg-gradient-to-b from-accent/[0.12] to-white/[0.03] shadow-glow"
                    : "border-white/10 bg-white/[0.035] hover:border-white/20"
                }`}
              >
                {plan.slug === "annual" && (
                  <span className="absolute -top-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 rounded-full bg-accent px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-black">
                    <Crown className="h-3 w-3" /> Best value
                  </span>
                )}
                {plan.slug === "quarterly" && (
                  <span className="absolute -top-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 rounded-full border border-accent/40 bg-black px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-accent">
                    Most popular
                  </span>
                )}

                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/45">
                  {plan.name}
                </p>
                <div className="mt-3 flex items-end gap-1.5">
                  <span className="font-display text-4xl font-bold tracking-tight">
                    {formatINR(plan.price)}
                  </span>
                  <span className="pb-1 text-sm text-white/45">
                    /{plan.durationDays === 1 ? "visit" : plan.durationDays === 30 ? "month" : `${plan.durationDays} days`}
                  </span>
                </div>
                <p className="mt-1 text-xs text-white/50">{plan.tagline}</p>
                {perMonth && plan.slug !== "monthly" && (
                  <p className="mt-1 text-xs font-medium text-accent/90">≈ {formatINR(perMonth)} per month</p>
                )}

                <ul className="mt-5 flex-1 space-y-2.5">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-white/70">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                      {f}
                    </li>
                  ))}
                </ul>

                <Link
                  href={`/join?plan=${plan.slug}`}
                  className={`mt-6 ${popular ? "btn-primary" : "btn-outline"} w-full`}
                >
                  Join Now
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* Add-ons */}
        {addons.length > 0 && (
          <div className="mt-16">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
              <div>
                <h3 className="font-display text-2xl font-bold">Special plans & add-ons</h3>
                <p className="mt-1 text-sm text-white/50">Extras you can add to your membership.</p>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {addons.map((a) => (
                <div
                  key={a.id}
                  className="glass flex flex-col p-5 transition hover:border-accent/30 hover:bg-white/[0.06]"
                >
                  <p className="font-semibold">{a.name}</p>
                  <p className="mt-1 font-display text-2xl font-bold text-accent">
                    {a.price > 0 ? formatINR(a.price) : "On request"}
                  </p>
                  <p className="mt-1 text-xs text-white/45">{a.tagline}</p>
                  <p className="mt-3 flex-1 text-sm text-white/60">{a.description}</p>
                  {a.price > 0 ? (
                    <Link href={`/join?plan=${a.slug}`} className="btn-outline mt-4 w-full py-2.5">
                      Join Now
                    </Link>
                  ) : (
                    <a href="tel:+917415566680" className="btn-outline mt-4 w-full py-2.5">
                      <Phone className="h-4 w-4" /> Call to enquire
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="mt-10 text-center text-xs text-white/40">
          Cafeteria bill is not included in any plan and is paid separately. Admission fee, if any,
          and offers: ask at the front desk. Prices other than Monthly may change.
        </p>
      </div>
    </section>
  );
}
