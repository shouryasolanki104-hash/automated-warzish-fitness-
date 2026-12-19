import { PaymentsTable } from "@/components/admin/PaymentsTable";

export const dynamic = "force-dynamic";

export default function AdminPaymentsPage() {
  return (
    <div>
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Admin</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">Payments</h1>
        <p className="mt-1.5 text-sm text-white/50">
          Full payment ledger with date-range and status filters. Export the filtered list as CSV.
        </p>
      </div>
      <PaymentsTable />
    </div>
  );
}
