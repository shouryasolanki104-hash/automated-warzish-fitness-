"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Download, RefreshCw } from "lucide-react";
import { Badge, Button, Skeleton } from "@/components/ui";
import { formatDateTime, formatINR } from "@/lib/utils";

type PaymentRow = {
  id: string;
  memberName: string;
  email: string;
  plan: string;
  amount: number;
  status: string;
  method: string;
  reference: string;
  createdAt: string;
};

type Response = { items: PaymentRow[]; total: number; totalAmount: number; page: number; pageSize: number };

export function PaymentsTable() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Response | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const queryString = useCallback(
    (withPage = true) => {
      const p = new URLSearchParams();
      if (from) p.set("from", from);
      if (to) p.set("to", to);
      if (status) p.set("status", status);
      if (withPage) {
        p.set("page", String(page));
        p.set("pageSize", "10");
      }
      return p.toString();
    },
    [from, to, status, page]
  );

  const load = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const res = await fetch(`/api/payments?${queryString()}`, { cache: "no-store" });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Could not load payments.");
        setData(json as Response);
        setError("");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load payments.");
      } finally {
        setLoading(false);
      }
    },
    [queryString]
  );

  useEffect(() => {
    load();
    const t = setInterval(() => load(true), 12000);
    return () => clearInterval(t);
  }, [load]);

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <div>
      {/* Filters */}
      <div className="glass mb-5 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto_auto] lg:items-end">
        <div>
          <label className="label" htmlFor="pay-from">
            From date
          </label>
          <input
            id="pay-from"
            type="date"
            value={from}
            onChange={(e) => {
              setFrom(e.target.value);
              setPage(1);
            }}
            className="input-dark py-2.5 [color-scheme:dark]"
          />
        </div>
        <div>
          <label className="label" htmlFor="pay-to">
            To date
          </label>
          <input
            id="pay-to"
            type="date"
            value={to}
            onChange={(e) => {
              setTo(e.target.value);
              setPage(1);
            }}
            className="input-dark py-2.5 [color-scheme:dark]"
          />
        </div>
        <div>
          <label className="label" htmlFor="pay-status">
            Status
          </label>
          <select
            id="pay-status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="input-dark py-2.5"
          >
            <option value="">All statuses</option>
            <option value="SUCCESS">SUCCESS</option>
            <option value="PENDING">PENDING</option>
            <option value="FAILED">FAILED</option>
          </select>
        </div>
        <a href={`/api/payments/export?${queryString(false)}`} className="btn-primary py-2.5">
          <Download className="h-4 w-4" /> Export CSV
        </a>
        <Button variant="outline" onClick={() => load()} className="py-2.5">
          <RefreshCw className="h-4 w-4" /> Refresh
        </Button>
      </div>

      {/* Totals */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="chip">
          {data?.total ?? 0} payments match
        </span>
        <span className="chip border-accent/25 bg-accent/10 text-accent">
          Total amount: {formatINR(data?.totalAmount ?? 0)}
        </span>
      </div>

      {error && (
        <p className="mb-4 rounded-xl border border-red-400/25 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      )}

      <div className="glass-strong overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.03] text-xs uppercase tracking-wider text-white/45">
                <th className="px-4 py-3.5 font-medium">Date &amp; time</th>
                <th className="px-4 py-3.5 font-medium">Member</th>
                <th className="px-4 py-3.5 font-medium">Plan</th>
                <th className="px-4 py-3.5 font-medium">Amount</th>
                <th className="px-4 py-3.5 font-medium">Status</th>
                <th className="px-4 py-3.5 font-medium">Method</th>
                <th className="px-4 py-3.5 font-medium">Reference</th>
              </tr>
            </thead>
            <tbody>
              {loading && !data
                ? Array.from({ length: 6 }).map((_, i) => (
                    <tr key={i} className="border-b border-white/5">
                      <td colSpan={7} className="px-4 py-3">
                        <Skeleton className="h-9 w-full" />
                      </td>
                    </tr>
                  ))
                : data?.items.map((p) => (
                    <tr key={p.id} className="border-b border-white/5 transition hover:bg-white/[0.025] last:border-0">
                      <td className="px-4 py-3.5 text-white/65">{formatDateTime(p.createdAt)}</td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium">{p.memberName}</p>
                        <p className="text-xs text-white/40">{p.email}</p>
                      </td>
                      <td className="px-4 py-3.5 text-white/70">{p.plan}</td>
                      <td className="px-4 py-3.5 font-semibold">{formatINR(p.amount)}</td>
                      <td className="px-4 py-3.5">
                        <Badge
                          tone={p.status === "SUCCESS" ? "success" : p.status === "PENDING" ? "warning" : "danger"}
                        >
                          {p.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 capitalize text-white/60">{p.method}</td>
                      <td className="px-4 py-3.5 font-mono text-xs text-white/40">{p.reference}</td>
                    </tr>
                  ))}
              {data && data.items.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-sm text-white/50">
                    No payments match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-4 py-3.5 text-xs text-white/50">
          <p>
            Showing {data && data.total > 0 ? (data.page - 1) * data.pageSize + 1 : 0}–
            {data ? Math.min(data.page * data.pageSize, data.total) : 0} of {data?.total ?? 0} payments
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-3 py-1.5 transition hover:border-accent/40 disabled:opacity-35"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Prev
            </button>
            <span className="px-1 text-white/70">
              Page {page} / {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-3 py-1.5 transition hover:border-accent/40 disabled:opacity-35"
            >
              Next <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
