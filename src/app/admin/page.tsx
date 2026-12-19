import { AnalyticsDashboard } from "@/components/admin/AnalyticsDashboard";

export const dynamic = "force-dynamic";

export default function AdminOverviewPage() {
  return (
    <div>
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Admin overview</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Gym performance
        </h1>
        <p className="mt-1.5 text-sm text-white/50">
          Revenue, expenses, profit and member counts — updated live.
        </p>
      </div>
      <AnalyticsDashboard />
    </div>
  );
}
