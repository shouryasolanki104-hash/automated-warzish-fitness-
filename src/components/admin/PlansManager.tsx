"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Plus, RefreshCw, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge, Button, Skeleton } from "@/components/ui";
import type { PublicPlan } from "@/lib/types";
import { formatINR } from "@/lib/utils";

const TYPES = [
  { value: "DAY_PASS", label: "Day Pass" },
  { value: "MONTHLY", label: "Monthly" },
  { value: "QUARTERLY", label: "Quarterly" },
  { value: "HALF_YEARLY", label: "Half-Yearly" },
  { value: "ANNUAL", label: "Annual" },
  { value: "ADDON", label: "Add-on" },
];

type Draft = { name: string; price: string; durationDays: string; type: string };

export function PlansManager() {
  const [items, setItems] = useState<PublicPlan[] | null>(null);
  const [error, setError] = useState("");
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const [newPlan, setNewPlan] = useState<Draft>({
    name: "",
    price: "",
    durationDays: "30",
    type: "MONTHLY",
  });
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/plans?all=1", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not load plans.");
      const plans = json.items as PublicPlan[];
      setItems(plans);
      const d: Record<string, Draft> = {};
      for (const p of plans) {
        d[p.id] = {
          name: p.name,
          price: String(p.price),
          durationDays: String(p.durationDays),
          type: p.type,
        };
      }
      setDrafts(d);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load plans.");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function updateDraft(id: string, patch: Partial<Draft>) {
    setDrafts((prev) => ({ ...prev, [id]: { ...prev[id], ...patch } }));
  }

  async function savePlan(id: string) {
    const d = drafts[id];
    if (!d) return;
    setSavingId(id);
    try {
      const res = await fetch(`/api/plans/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: d.name,
          price: Number(d.price),
          durationDays: Number(d.durationDays),
          type: d.type,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not update the plan.");
      toast.success(`${d.name} updated.`);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update the plan.");
    } finally {
      setSavingId(null);
    }
  }

  async function toggleActive(plan: PublicPlan) {
    setSavingId(plan.id);
    try {
      const res = await fetch(`/api/plans/${plan.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !plan.active }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not update the plan.");
      toast.success(`${plan.name} is now ${!plan.active ? "active" : "inactive"}.`);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update the plan.");
    } finally {
      setSavingId(null);
    }
  }

  async function deletePlan(plan: PublicPlan) {
    setSavingId(plan.id);
    try {
      const res = await fetch(`/api/plans/${plan.id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not delete the plan.");
      toast.success(`${plan.name} deleted.`);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete the plan.");
    } finally {
      setSavingId(null);
    }
  }

  async function createPlan(e: React.FormEvent) {
    e.preventDefault();
    if (newPlan.name.trim().length < 2) return toast.error("Enter a plan name.");
    const price = Number(newPlan.price);
    const days = Number(newPlan.durationDays);
    if (!Number.isFinite(price) || price < 0) return toast.error("Enter a valid price (0 = on request).");
    if (!Number.isFinite(days) || days < 1) return toast.error("Duration must be at least 1 day.");

    setCreating(true);
    try {
      const res = await fetch("/api/plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newPlan.name.trim(),
          price,
          durationDays: days,
          type: newPlan.type,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not create the plan.");
      toast.success(`${newPlan.name} created.`);
      setNewPlan({ name: "", price: "", durationDays: "30", type: "MONTHLY" });
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not create the plan.");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Add plan */}
      <form onSubmit={createPlan} className="glass-strong p-5">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold">
          <Plus className="h-4 w-4 text-accent" /> Add a new plan
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_auto] lg:items-end">
          <div>
            <label className="label" htmlFor="np-name">
              Plan name
            </label>
            <input
              id="np-name"
              value={newPlan.name}
              onChange={(e) => setNewPlan({ ...newPlan, name: e.target.value })}
              placeholder="e.g. Couple Annual"
              className="input-dark py-2.5"
            />
          </div>
          <div>
            <label className="label" htmlFor="np-price">
              Price (₹)
            </label>
            <input
              id="np-price"
              type="number"
              min={0}
              value={newPlan.price}
              onChange={(e) => setNewPlan({ ...newPlan, price: e.target.value })}
              placeholder="0 = on request"
              className="input-dark py-2.5"
            />
          </div>
          <div>
            <label className="label" htmlFor="np-days">
              Duration (days)
            </label>
            <input
              id="np-days"
              type="number"
              min={1}
              value={newPlan.durationDays}
              onChange={(e) => setNewPlan({ ...newPlan, durationDays: e.target.value })}
              className="input-dark py-2.5"
            />
          </div>
          <div>
            <label className="label" htmlFor="np-type">
              Type
            </label>
            <select
              id="np-type"
              value={newPlan.type}
              onChange={(e) => setNewPlan({ ...newPlan, type: e.target.value })}
              className="input-dark py-2.5"
            >
              {TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <Button type="submit" loading={creating} className="py-2.5">
            {!creating && <Plus className="h-4 w-4" />} Add plan
          </Button>
        </div>
      </form>

      {error && (
        <p className="rounded-xl border border-red-400/25 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      )}

      {/* Existing plans */}
      <div className="glass-strong overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5">
          <p className="text-sm font-semibold">All plans</p>
          <Button variant="outline" onClick={load} className="py-2 text-xs">
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.03] text-xs uppercase tracking-wider text-white/45">
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Price (₹)</th>
                <th className="px-4 py-3 font-medium">Days</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items === null
                ? Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="border-b border-white/5">
                      <td colSpan={6} className="px-4 py-3">
                        <Skeleton className="h-9 w-full" />
                      </td>
                    </tr>
                  ))
                : items.map((p) => {
                    const d = drafts[p.id] ?? {
                      name: p.name,
                      price: String(p.price),
                      durationDays: String(p.durationDays),
                      type: p.type,
                    };
                    const dirty =
                      d.name !== p.name ||
                      d.price !== String(p.price) ||
                      d.durationDays !== String(p.durationDays) ||
                      d.type !== p.type;
                    return (
                      <tr key={p.id} className="border-b border-white/5 last:border-0">
                        <td className="px-4 py-3">
                          <input
                            value={d.name}
                            onChange={(e) => updateDraft(p.id, { name: e.target.value })}
                            className="input-dark min-w-[160px] py-2"
                            aria-label={`Name of ${p.name}`}
                          />
                          <p className="mt-1 text-[11px] text-white/35">
                            {p.slug} · {p.price > 0 ? formatINR(p.price) : "On request"}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="number"
                            min={0}
                            value={d.price}
                            onChange={(e) => updateDraft(p.id, { price: e.target.value })}
                            className="input-dark w-28 py-2"
                            aria-label={`Price of ${p.name}`}
                          />
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="number"
                            min={1}
                            value={d.durationDays}
                            onChange={(e) => updateDraft(p.id, { durationDays: e.target.value })}
                            className="input-dark w-24 py-2"
                            aria-label={`Duration in days of ${p.name}`}
                          />
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={d.type}
                            onChange={(e) => updateDraft(p.id, { type: e.target.value })}
                            className="input-dark w-36 py-2"
                            aria-label={`Type of ${p.name}`}
                          >
                            {TYPES.map((t) => (
                              <option key={t.value} value={t.value}>
                                {t.label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <button onClick={() => toggleActive(p)} disabled={savingId === p.id} aria-label="Toggle active">
                            <Badge tone={p.active ? "success" : "neutral"}>
                              {p.active ? "ACTIVE" : "INACTIVE"}
                            </Badge>
                          </button>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => savePlan(p.id)}
                              disabled={!dirty || savingId === p.id}
                              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition ${
                                dirty
                                  ? "border-accent/50 bg-accent/10 text-accent hover:bg-accent/20"
                                  : "border-white/10 text-white/30"
                              }`}
                            >
                              {dirty ? <Save className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" />}
                              Save
                            </button>
                            <button
                              onClick={() => deletePlan(p)}
                              disabled={savingId === p.id}
                              aria-label={`Delete ${p.name}`}
                              className="rounded-lg border border-white/10 p-2 text-white/60 transition hover:border-red-400/40 hover:text-red-300 disabled:opacity-40"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
            </tbody>
          </table>
        </div>
      </div>
      <p className="text-xs text-white/40">
        A plan with existing members cannot be deleted. Turn it inactive instead to hide it from the
        website.
      </p>
    </div>
  );
}
