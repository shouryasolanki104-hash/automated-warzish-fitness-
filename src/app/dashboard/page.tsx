import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  CreditCard,
  Dumbbell,
  Phone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Logo, Badge } from "@/components/ui";
import { SignOutButton } from "@/components/SignOutButton";
import { ExpiryCountdown } from "@/components/ExpiryCountdown";
import { formatDate, formatDateTime, formatINR } from "@/lib/utils";

export const dynamic = "force-dynamic";

function statusTone(status: string) {
  if (status === "ACTIVE") return "success" as const;
  if (status === "PENDING") return "warning" as const;
  return "danger" as const;
}

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      member: {
        include: {
          plan: true,
          payments: { orderBy: { createdAt: "desc" } },
        },
      },
    },
  });
  if (!user) redirect("/");

  const member = user.member;
  const isExpired = member ? member.expiryDate < new Date() || member.status !== "ACTIVE" : false;

  return (
    <main className="relative min-h-screen overflow-hidden bg-black">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute -left-40 top-0 h-[28rem] w-[28rem] animate-blob rounded-full bg-accent/12 blur-[130px]" />
        <div className="absolute bottom-0 right-0 h-[24rem] w-[24rem] animate-blob rounded-full bg-emerald-400/10 blur-[120px] [animation-delay:4s]" />
      </div>

      {/* Top bar */}
      <header className="relative z-20 border-b border-white/10 bg-black/60 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link href="/home" aria-label="Warzish Fitness Club home">
            <Logo />
          </Link>
          <nav className="flex items-center gap-1">
            <Link href="/home" className="btn-ghost hidden text-sm sm:inline-flex">
              Home
            </Link>
            <Link href="/pricing" className="btn-ghost hidden text-sm sm:inline-flex">
              Pricing
            </Link>
            {session.user.role === "ADMIN" && (
              <Link href="/admin" className="btn-outline px-3.5 py-2 text-xs">
                Admin panel
              </Link>
            )}
            <SignOutButton />
          </nav>
        </div>
      </header>

      <div className="relative z-10 mx-auto max-w-6xl px-5 pb-28 pt-10 sm:px-8">
        {/* Greeting */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Member dashboard</p>
            <h1 className="mt-2 font-display text-4xl font-bold tracking-tight">
              Hello, {user.name.split(" ")[0]} 👋
            </h1>
            <p className="mt-1.5 text-sm text-white/50">{user.email}</p>
          </div>
          <Link href="/pricing" className="btn-primary">
            <Sparkles className="h-4 w-4" /> {member ? "Renew or upgrade" : "Buy a membership"}
          </Link>
        </div>

        {!member ? (
          <div className="glass-strong mt-10 p-8 text-center sm:p-12">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-accent/25 bg-accent/10 text-accent">
              <Dumbbell className="h-7 w-7" />
            </span>
            <h2 className="mt-5 font-display text-2xl font-bold">No membership yet</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-white/55">
              Pick a plan on the pricing page and pay online. Your membership activates instantly and
              you get a thank-you message with your expiry date.
            </p>
            <Link href="/pricing" className="btn-primary mt-6">
              View plans <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <>
            {/* Membership card */}
            <div className="mt-8 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
              <div className="glass-strong relative overflow-hidden p-6 sm:p-8">
                <div className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-accent/15 blur-3xl" />
                <div className="relative flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.18em] text-white/45">Current plan</p>
                    <h2 className="mt-1.5 font-display text-3xl font-bold">{member.plan.name}</h2>
                    <p className="mt-1 text-sm text-white/50">
                      {member.plan.durationDays} days · {formatINR(member.plan.price)}
                    </p>
                  </div>
                  <Badge tone={isExpired ? "danger" : statusTone(member.status)}>
                    {isExpired ? "Expired" : member.status}
                  </Badge>
                </div>

                <div className="relative mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                    <p className="flex items-center gap-1.5 text-xs text-white/45">
                      <CalendarDays className="h-3.5 w-3.5" /> Joined on
                    </p>
                    <p className="mt-1 font-semibold">{formatDate(member.joinDate)}</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                    <p className="flex items-center gap-1.5 text-xs text-white/45">
                      <CalendarDays className="h-3.5 w-3.5" /> Valid until
                    </p>
                    <p className="mt-1 font-semibold">{formatDate(member.expiryDate)}</p>
                  </div>
                </div>

                <div className="relative mt-6">
                  <ExpiryCountdown
                    expiryDate={member.expiryDate.toISOString()}
                    joinDate={member.joinDate.toISOString()}
                    durationDays={member.plan.durationDays}
                  />
                </div>

                {isExpired && (
                  <div className="relative mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-400/25 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
                    Your membership is not active. Renew to get back on the floor.
                    <Link href="/pricing" className="font-semibold underline underline-offset-4">
                      Renew now
                    </Link>
                  </div>
                )}
              </div>

              {/* Quick info */}
              <div className="glass-strong p-6 sm:p-8">
                <h3 className="font-display text-lg font-bold">Club info</h3>
                <div className="mt-4 space-y-3 text-sm">
                  <div className="flex items-start gap-3 rounded-xl bg-white/[0.04] p-3.5">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <div>
                      <p className="font-medium">Timings</p>
                      <p className="text-white/50">Mon–Sat 6 am – 11:30 pm · Sun 9 am – 1 pm</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-xl bg-white/[0.04] p-3.5">
                    <Dumbbell className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <div>
                      <p className="font-medium">Gym address</p>
                      <p className="text-white/50">
                        896 R, Nariman Point Road, 897, MR-4, Mahalaxmi Nagar, Indore, MP 452010
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-xl bg-white/[0.04] p-3.5">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <div>
                      <p className="font-medium">Front desk</p>
                      <p className="text-white/50">074155 66680</p>
                    </div>
                  </div>
                </div>
                <p className="mt-4 text-xs text-white/40">
                  Need help? Ask the assistant in the bottom-right corner.
                </p>
              </div>
            </div>

            {/* Payment history */}
            <div className="glass-strong mt-6 p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="flex items-center gap-2 font-display text-xl font-bold">
                    <CreditCard className="h-5 w-5 text-accent" /> Payment history
                  </h3>
                  <p className="mt-1 text-sm text-white/50">
                    All payments linked to your membership.
                  </p>
                </div>
                <span className="chip border-accent/25 bg-accent/10 text-accent">
                  Total paid{" "}
                  {formatINR(
                    member.payments
                      .filter((p) => p.status === "SUCCESS")
                      .reduce((s, p) => s + p.amount, 0)
                  )}
                </span>
              </div>

              {member.payments.length === 0 ? (
                <p className="mt-6 rounded-xl border border-white/10 bg-white/[0.03] p-6 text-center text-sm text-white/50">
                  No payments recorded yet.
                </p>
              ) : (
                <div className="mt-5 overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-white/45">
                        <th className="py-3 pr-4 font-medium">Date</th>
                        <th className="py-3 pr-4 font-medium">Amount</th>
                        <th className="py-3 pr-4 font-medium">Method</th>
                        <th className="py-3 pr-4 font-medium">Status</th>
                        <th className="py-3 font-medium">Reference</th>
                      </tr>
                    </thead>
                    <tbody>
                      {member.payments.map((p) => (
                        <tr key={p.id} className="border-b border-white/5 last:border-0">
                          <td className="py-3.5 pr-4 text-white/70">{formatDateTime(p.createdAt)}</td>
                          <td className="py-3.5 pr-4 font-semibold">{formatINR(p.amount)}</td>
                          <td className="py-3.5 pr-4 capitalize text-white/60">{p.method}</td>
                          <td className="py-3.5 pr-4">
                            <Badge
                              tone={
                                p.status === "SUCCESS"
                                  ? "success"
                                  : p.status === "PENDING"
                                    ? "warning"
                                    : "danger"
                              }
                            >
                              {p.status}
                            </Badge>
                          </td>
                          <td className="py-3.5 font-mono text-xs text-white/40">
                            {p.reference ?? "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
