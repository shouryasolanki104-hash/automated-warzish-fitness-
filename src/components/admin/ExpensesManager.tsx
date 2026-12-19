"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Receipt, RefreshCw, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button, Skeleton } from "@/components/ui";
import { formatDate, formatINR } from "@/lib/utils";

type Expense = { id: string; title: string; amount: number; category: string; date: string };

const CATEGORIES = ["Rent", "Salaries", "Equipment", "Utilities", "Marketing", "Maintenance", "Other"];

function todayInput() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function ExpensesManager() {
  const [items, setItems] = useState<Expense[] | null>(null);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Rent");
  const [date, setDate] = useState(todayInput());
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/expenses", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not load expenses.");
      setItems(json.items);
      setTotal(json.total);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load expenses.");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setAmount("");
    setCategory("Rent");
    setDate(todayInput());
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (title.trim().length < 2) return toast.error("Enter an expense title.");
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) return toast.error("Enter a valid amount greater than 0.");

    setSaving(true);
    try {
      const res = await fetch(editingId ? `/api/expenses/${editingId}` : "/api/expenses", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), amount: value, category, date }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not save the expense.");
      toast.success(editingId ? "Expense updated." : "Expense added.");
      resetForm();
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save the expense.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/expenses/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not delete the expense.");
      toast.success("Expense deleted.");
      if (editingId === id) resetForm();
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete the expense.");
    } finally {
      setDeletingId(null);
    }
  }

  function startEdit(ex: Expense) {
    setEditingId(ex.id);
    setTitle(ex.title);
    setAmount(String(ex.amount));
    setCategory(ex.category);
    setDate(ex.date.slice(0, 10));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[360px_1fr]">
      {/* Form */}
      <form onSubmit={handleSubmit} className="glass-strong p-5 lg:sticky lg:top-6">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold">
            <Receipt className="h-4 w-4 text-accent" />
            {editingId ? "Edit expense" : "Log an expense"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg p-1.5 text-white/50 transition hover:bg-white/10 hover:text-white"
              aria-label="Cancel edit"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <p className="mt-1 text-xs text-white/45">
          Expenses feed the profit/loss maths in analytics.
        </p>

        <div className="mt-5 space-y-4">
          <div>
            <label className="label" htmlFor="exp-title">
              Title
            </label>
            <input
              id="exp-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Gym rent"
              className="input-dark"
              maxLength={80}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="exp-amount">
                Amount (₹)
              </label>
              <input
                id="exp-amount"
                type="number"
                min={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="18000"
                className="input-dark"
              />
            </div>
            <div>
              <label className="label" htmlFor="exp-date">
                Date
              </label>
              <input
                id="exp-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="input-dark [color-scheme:dark]"
              />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="exp-category">
              Category
            </label>
            <select
              id="exp-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="input-dark"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <Button type="submit" loading={saving} className="w-full">
            {!saving && (editingId ? <Pencil className="h-4 w-4" /> : <Plus className="h-4 w-4" />)}
            {editingId ? "Update expense" : "Add expense"}
          </Button>
        </div>
      </form>

      {/* List */}
      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="chip">{items?.length ?? 0} expenses</span>
            <span className="chip border-accent/25 bg-accent/10 text-accent">
              Total: {formatINR(total)}
            </span>
          </div>
          <Button variant="outline" onClick={load} className="py-2.5">
            <RefreshCw className="h-4 w-4" /> Refresh
          </Button>
        </div>

        {error && (
          <p className="mb-4 rounded-xl border border-red-400/25 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </p>
        )}

        <div className="glass-strong overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-white/[0.03] text-xs uppercase tracking-wider text-white/45">
                  <th className="px-4 py-3.5 font-medium">Date</th>
                  <th className="px-4 py-3.5 font-medium">Title</th>
                  <th className="px-4 py-3.5 font-medium">Category</th>
                  <th className="px-4 py-3.5 font-medium">Amount</th>
                  <th className="px-4 py-3.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items === null
                  ? Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i} className="border-b border-white/5">
                        <td colSpan={5} className="px-4 py-3">
                          <Skeleton className="h-9 w-full" />
                        </td>
                      </tr>
                    ))
                  : items.map((ex) => (
                      <tr key={ex.id} className="border-b border-white/5 transition hover:bg-white/[0.025] last:border-0">
                        <td className="px-4 py-3.5 text-white/60">{formatDate(ex.date)}</td>
                        <td className="px-4 py-3.5 font-medium">{ex.title}</td>
                        <td className="px-4 py-3.5">
                          <span className="chip">{ex.category}</span>
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-red-300">{formatINR(ex.amount)}</td>
                        <td className="px-4 py-3.5">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => startEdit(ex)}
                              aria-label={`Edit ${ex.title}`}
                              className="rounded-lg border border-white/10 p-2 text-white/60 transition hover:border-accent/40 hover:text-accent"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleDelete(ex.id)}
                              disabled={deletingId === ex.id}
                              aria-label={`Delete ${ex.title}`}
                              className="rounded-lg border border-white/10 p-2 text-white/60 transition hover:border-red-400/40 hover:text-red-300 disabled:opacity-40"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                {items && items.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center text-sm text-white/50">
                      No expenses yet. Add your first expense on the left.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
