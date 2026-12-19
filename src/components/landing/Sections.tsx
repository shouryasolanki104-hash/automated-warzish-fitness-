"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  BarChart3,
  Bell,
  Bot,
  ChevronDown,
  Clock,
  CreditCard,
  HeartPulse,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { Logo } from "@/components/ui";

/* ---------------------------------- Features --------------------------------- */

const FEATURES = [
  {
    icon: UserCheck,
    title: "Member tracking",
    text: "Every member, plan, expiry date and payment in one searchable table. No more paper registers.",
  },
  {
    icon: CreditCard,
    title: "Online payments",
    text: "Members pay by UPI, card or net banking through Razorpay. Payments are recorded automatically.",
  },
  {
    icon: Bell,
    title: "Automatic thank-you messages",
    text: "After each payment the member gets a WhatsApp or SMS with the amount and expiry date.",
  },
  {
    icon: BarChart3,
    title: "Profit & loss analytics",
    text: "Revenue, expenses, net profit and month-over-month change in clean charts.",
  },
  {
    icon: HeartPulse,
    title: "Retention & churn",
    text: "See active, expired and pending members at a glance so you can win them back.",
  },
  {
    icon: Bot,
    title: "24 × 7 AI assistant",
    text: "Members ask about timings, plans, renewals and payments. The chatbot answers instantly.",
  },
];

export function Features() {
  return (
    <section id="features" className="relative py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="chip border-accent/30 bg-accent/10 text-accent">
            <ShieldCheck className="h-3.5 w-3.5" /> For members and owners
          </span>
          <h2 className="mt-5 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Everything a gym <span className="text-accent">needs</span>
          </h2>
          <p className="mt-4 text-white/55">
            Built to fix the daily problems of gym owners: missed payments, forgotten renewals and
            messy records. Members get a smooth online experience too.
          </p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.45, delay: (i % 3) * 0.08 }}
              whileHover={{ y: -6 }}
              className="glass group p-6 transition-colors hover:border-accent/30 hover:bg-white/[0.055]"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-accent/25 bg-accent/10 text-accent transition group-hover:bg-accent group-hover:text-black">
                <f.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 font-display text-lg font-bold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/55">{f.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------- Contact ---------------------------------- */

const PHONE_DISPLAY = process.env.NEXT_PUBLIC_GYM_PHONE || "074155 66680";
const ADDRESS =
  process.env.NEXT_PUBLIC_GYM_ADDRESS ||
  "896 R, Nariman Point Road, 897, MR-4, Mahalaxmi Nagar, Indore, MP 452010";

export function ContactSection() {
  const tel = PHONE_DISPLAY.replace(/\D/g, "");
  return (
    <section id="contact" className="relative py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="chip border-accent/30 bg-accent/10 text-accent">
            <Phone className="h-3.5 w-3.5" /> Contact info
          </span>
          <h2 className="mt-5 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Find <span className="text-accent">us</span>
          </h2>
          <p className="mt-4 text-white/55">
            Near Bank of Baroda ATM, Mahalaxmi Nagar. Walk in or message us any time.
          </p>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          <div className="glass p-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/10 text-accent">
              <MapPin className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-display text-lg font-bold">Address</h3>
            <p className="mt-2 text-sm leading-relaxed text-white/60">{ADDRESS}</p>
            <a
              href="https://www.google.com/maps/search/?api=1&query=Warzish+Fitness+Club+Mahalaxmi+Nagar+Indore"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline mt-5 w-full py-2.5"
            >
              Open in Google Maps
            </a>
          </div>

          <div className="glass p-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/10 text-accent">
              <Phone className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-display text-lg font-bold">Phone & WhatsApp</h3>
            <p className="mt-2 text-sm text-white/60">{PHONE_DISPLAY}</p>
            <div className="mt-5 grid gap-2">
              <a href={`tel:+91${tel}`} className="btn-primary py-2.5">
                <Phone className="h-4 w-4" /> Call the gym
              </a>
              <a
                href={`https://wa.me/91${tel}?text=${encodeURIComponent(
                  "Hi Warzish Fitness Club, I want to know more about membership."
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline py-2.5"
              >
                <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
              </a>
            </div>
          </div>

          <div className="glass p-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/10 text-accent">
              <Clock className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-display text-lg font-bold">Opening hours</h3>
            <div className="mt-3 space-y-2 text-sm">
              <div className="flex items-center justify-between rounded-xl bg-white/[0.04] px-3.5 py-2.5">
                <span className="text-white/60">Monday to Saturday</span>
                <span className="font-semibold">6 am – 11:30 pm</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-white/[0.04] px-3.5 py-2.5">
                <span className="text-white/60">Sunday</span>
                <span className="font-semibold">9 am – 1 pm</span>
              </div>
            </div>
            <p className="mt-3 text-xs text-white/40">
              Hours may change on holidays and festivals such as Diwali.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------ FAQ ------------------------------------ */

const FAQS = [
  {
    q: "What are the gym timings?",
    a: "We are open Monday to Saturday from 6 am to 11:30 pm, and Sunday from 9 am to 1 pm. Hours may change on holidays and festivals such as Diwali.",
  },
  {
    q: "How do I join Warzish Fitness Club?",
    a: "Open the Pricing page, choose a plan and click Join Now. Enter your name, email and phone, and pay securely online. Your membership starts right away and you get a thank-you message with your expiry date.",
  },
  {
    q: "Is the cafeteria included in the membership?",
    a: "No. The cafeteria bill is separate and is not included in any plan. You can pay for cafeteria items at the counter.",
  },
  {
    q: "Can I try the gym for one day?",
    a: "Yes. The Day Pass costs ₹200 for one visit with full gym floor access. You can buy it online on the Pricing page.",
  },
  {
    q: "Do you offer Zumba classes?",
    a: "Yes. Zumba and group classes are available as an add-on at ₹1,500 per month. Ask the front desk for the current batch timings.",
  },
  {
    q: "Is personal coaching available?",
    a: "Yes. Personal coaching is one-on-one guidance toward your own goal. The price is on request. Call 074155 66680 or ask at the front desk.",
  },
  {
    q: "Can I freeze (pause) my membership?",
    a: "Half-Yearly plans include 1 freeze week and Annual plans include 2 freeze weeks. Request a freeze at the front desk.",
  },
  {
    q: "Is there an age limit to join?",
    a: "Valid photo ID is required at joining. Ask the front desk about age and guardian rules for younger members.",
  },
  {
    q: "Do you have lockers and AC?",
    a: "Use lockers where available and carry a towel. The club is not responsible for lost belongings. Ask the front desk about the current facilities.",
  },
  {
    q: "Is there a joining or admission fee?",
    a: "Admission fee, if any, and current offers are decided at the front desk. Please ask us before you pay.",
  },
  {
    q: "What should I bring to the gym?",
    a: "Wear proper training shoes and clean clothes, and bring a towel and water bottle. Wipe machines after use and return weights to the rack.",
  },
  {
    q: "Which payment methods do you accept?",
    a: "You can pay online through Razorpay (UPI, cards and net banking) on this website, or pay cash at the front desk. Cafeteria bills are paid separately.",
  },
];

export function FaqSection() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faqs" className="relative py-24">
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="chip border-accent/30 bg-accent/10 text-accent">FAQ</span>
          <h2 className="mt-5 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Questions, <span className="text-accent">answered</span>
          </h2>
        </div>

        <div className="mt-12 space-y-3">
          {FAQS.map((f, i) => {
            const isOpen = open === i;
            return (
              <div
                key={f.q}
                className={`overflow-hidden rounded-2xl border transition ${
                  isOpen ? "border-accent/30 bg-white/[0.05]" : "border-white/10 bg-white/[0.03]"
                }`}
              >
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold sm:text-base"
                >
                  {f.q}
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-accent transition-transform ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    transition={{ duration: 0.2 }}
                  >
                    <p className="px-5 pb-5 text-sm leading-relaxed text-white/60">{f.a}</p>
                  </motion.div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------- Footer ---------------------------------- */

export function Footer() {
  return (
    <footer className="relative border-t border-white/10 bg-ink-900 py-12">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/50">
            Warzish Fitness Club — strength, cardio, Zumba and coaching in Mahalaxmi Nagar, Indore.
            Train smart, leave stronger.
          </p>
          <p className="mt-4 text-xs text-white/40">{ADDRESS}</p>
          <p className="mt-1 text-xs text-white/40">
            Phone: {PHONE_DISPLAY} · Mon–Sat 6 am–11:30 pm · Sun 9 am–1 pm
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/45">Menu</p>
          <ul className="mt-4 space-y-2.5 text-sm text-white/65">
            <li>
              <Link href="/home#home" className="transition hover:text-accent">
                Home
              </Link>
            </li>
            <li>
              <Link href="/pricing" className="transition hover:text-accent">
                Pricing
              </Link>
            </li>
            <li>
              <Link href="/home#contact" className="transition hover:text-accent">
                Contact Info
              </Link>
            </li>
            <li>
              <Link href="/home#faqs" className="transition hover:text-accent">
                FAQs
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/45">Account</p>
          <ul className="mt-4 space-y-2.5 text-sm text-white/65">
            <li>
              <Link href="/" className="transition hover:text-accent">
                Sign In
              </Link>
            </li>
            <li>
              <Link href="/dashboard" className="transition hover:text-accent">
                Member Dashboard
              </Link>
            </li>
            <li>
              <Link href="/pricing" className="transition hover:text-accent">
                Join Now
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="mx-auto mt-10 flex max-w-7xl flex-col items-center justify-between gap-2 border-t border-white/10 px-5 pt-6 text-xs text-white/35 sm:flex-row sm:px-8">
        <p>© {new Date().getFullYear()} Warzish Fitness Club. All rights reserved.</p>
        <p>Rated 4.9 ★ on Fitpass</p>
      </div>
    </footer>
  );
}
