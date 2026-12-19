import { PlansManager } from "@/components/admin/PlansManager";

export const dynamic = "force-dynamic";

export default function AdminPlansPage() {
  return (
    <div>
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Admin</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Membership plans
        </h1>
        <p className="mt-1.5 text-sm text-white/50">
          Change prices, durations and availability. Updates show on the website immediately.
        </p>
      </div>
      <PlansManager />
    </div>
  );
}
