import { AnalyticsDashboard } from "@/components/admin/AnalyticsDashboard";

export const dynamic = "force-dynamic";

export default function AdminAnalyticsPage() {
  return (
    <div>
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Analytics</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Profit, loss &amp; growth
        </h1>
        <p className="mt-1.5 text-sm text-white/50">
          Monthly revenue vs expenses, profit/loss bars, plan mix and month-over-month change.
        </p>
      </div>
      <AnalyticsDashboard />
    </div>
  );
}
