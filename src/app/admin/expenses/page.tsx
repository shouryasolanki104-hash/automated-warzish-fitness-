import { ExpensesManager } from "@/components/admin/ExpensesManager";

export const dynamic = "force-dynamic";

export default function AdminExpensesPage() {
  return (
    <div>
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Admin</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">Expenses</h1>
        <p className="mt-1.5 text-sm text-white/50">
          Log rent, salaries, equipment, utilities and more so profit/loss maths uses real data.
        </p>
      </div>
      <ExpensesManager />
    </div>
  );
}
