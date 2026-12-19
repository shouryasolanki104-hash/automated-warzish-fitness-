"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Eye,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { Badge, Button, Skeleton } from "@/components/ui";
import { formatDate, formatDateTime, formatINR } from "@/lib/utils";

type MemberRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  plan: string;
  joinDate: string;
  expiryDate: string;
  status: string;
  paymentStatus: "PAID" | "PENDING" | "UNPAID";
  totalPaid: number;
  lastPaymentAt: string | null;
  payments: { id: string; amount: number; status: string; method: string; createdAt: string }[];
};

type Response = { items: MemberRow[]; total: number; page: number; pageSize: number };

const COLUMNS: { key: string; label: string; sortable?: boolean }[] = [
  { key: "name", label: "Member", sortable: true },
  { key: "plan", label: "Plan", sortable: true },
  { key: "joinDate", label: "Joined", sortable: true },
  { key: "expiryDate", label: "Expiry", sortable: true },
  { key: "status", label: "Status", sortable: true },
  { key: "paymentStatus", label: "Payment", sortable: true },
];

export function MembersTable() {
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sort, setSort] = useState("joinDate");
  const [order, setOrder] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Response | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<MemberRow | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebounced(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const params = new URLSearchParams({
          search: debounced,
          sort,
          order,
          page: String(page),
          pageSize: "10",
          status: statusFilter,
        });
        const res = await fetch(`/api/members?${params.toString()}`, { cache: "no-store" });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Could not load members.");
        setData(json as Response);
        setError("");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load members.");
      } finally {
        setLoading(false);
      }
    },
    [debounced, sort, order, page, statusFilter]
  );

  useEffect(() => {
    load();
    const t = setInterval(() => load(true), 12000);
    return () => clearInterval(t);
  }, [load]);

  function toggleSort(key: string) {
    if (sort === key) setOrder((o) => (o === "asc" ? "desc" : "asc"));
    else {
      setSort(key);
      setOrder(key === "name" || key === "plan" ? "asc" : "desc");
    }
    setPage(1);
  }

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <div>
      {/* Filters */}
      <div className="glass mb-5 flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, phone or plan..."
            className="input-dark py-2.5 pl-10"
            aria-label="Search members"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="input-dark py-2.5 sm:w-44"
          aria-label="Filter by membership status"
        >
          <option value="">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="PENDING">Pending</option>
          <option value="EXPIRED">Expired</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
        <Button variant="outline" onClick={() => load()} className="py-2.5">
          <RefreshCw className="h-4 w-4" /> Refresh
        </Button>
      </div>

      {error && (
        <p className="mb-4 rounded-xl border border-red-400/25 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      )}

      {/* Table */}
      <div className="glass-strong overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.03] text-xs uppercase tracking-wider text-white/45">
                {COLUMNS.map((c) => (
                  <th key={c.key} className="px-4 py-3.5 font-medium">
                    <button
                      onClick={() => toggleSort(c.key)}
                      className="inline-flex items-center gap-1 transition hover:text-white"
                    >
                      {c.label}
                      {sort === c.key &&
                        (order === "asc" ? (
                          <ArrowUp className="h-3.5 w-3.5 text-accent" />
                        ) : (
                          <ArrowDown className="h-3.5 w-3.5 text-accent" />
                        ))}
                    </button>
                  </th>
                ))}
                <th className="px-4 py-3.5 text-right font-medium">Actions</th>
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
                : data?.items.map((m) => (
                    <tr key={m.id} className="border-b border-white/5 transition hover:bg-white/[0.025] last:border-0">
                      <td className="px-4 py-3.5">
                        <p className="font-medium">{m.name}</p>
                        <p className="text-xs text-white/40">{m.email}</p>
                        <p className="text-xs text-white/40">{m.phone}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-white/80">{m.plan}</p>
                        <p className="text-xs text-white/40">Paid {formatINR(m.totalPaid)}</p>
                      </td>
                      <td className="px-4 py-3.5 text-white/60">{formatDate(m.joinDate)}</td>
                      <td className="px-4 py-3.5 text-white/60">{formatDate(m.expiryDate)}</td>
                      <td className="px-4 py-3.5">
                        <Badge
                          tone={
                            m.status === "ACTIVE"
                              ? "success"
                              : m.status === "PENDING"
                                ? "warning"
                                : "danger"
                          }
                        >
                          {m.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge
                          tone={
                            m.paymentStatus === "PAID"
                              ? "success"
                              : m.paymentStatus === "PENDING"
                                ? "warning"
                                : "danger"
                          }
                        >
                          {m.paymentStatus === "PENDING" ? "PENDING" : m.paymentStatus}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          onClick={() => setSelected(m)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-white/75 transition hover:border-accent/40 hover:text-accent"
                        >
                          <Eye className="h-3.5 w-3.5" /> View
                        </button>
                      </td>
                    </tr>
                  ))}
              {data && data.items.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-sm text-white/50">
                    No members match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-4 py-3.5 text-xs text-white/50">
          <p>
            Showing {data && data.total > 0 ? (data.page - 1) * data.pageSize + 1 : 0}–
            {data ? Math.min(data.page * data.pageSize, data.total) : 0} of {data?.total ?? 0} members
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

      {/* Member detail drawer */}
      {selected && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            className="glass-strong max-h-[85vh] w-full max-w-lg overflow-y-auto p-6"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label={`${selected.name} details`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-bold">{selected.name}</h2>
                <p className="text-xs text-white/45">
                  {selected.email} · {selected.phone}
                </p>
              </div>
              <button
                onClick={() => setSelected(null)}
                aria-label="Close details"
                className="rounded-lg p-1.5 text-white/50 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-white/[0.04] p-3.5">
                <p className="text-xs text-white/40">Plan</p>
                <p className="mt-1 font-semibold">{selected.plan}</p>
              </div>
              <div className="rounded-xl bg-white/[0.04] p-3.5">
                <p className="text-xs text-white/40">Total paid</p>
                <p className="mt-1 font-semibold text-accent">{formatINR(selected.totalPaid)}</p>
              </div>
              <div className="rounded-xl bg-white/[0.04] p-3.5">
                <p className="text-xs text-white/40">Joined</p>
                <p className="mt-1 font-semibold">{formatDate(selected.joinDate)}</p>
              </div>
              <div className="rounded-xl bg-white/[0.04] p-3.5">
                <p className="text-xs text-white/40">Expires</p>
                <p className="mt-1 font-semibold">{formatDate(selected.expiryDate)}</p>
              </div>
            </div>

            <h3 className="mt-5 text-sm font-semibold">Payments</h3>
            {selected.payments.length === 0 ? (
              <p className="mt-2 rounded-xl border border-white/10 p-4 text-center text-sm text-white/45">
                No payments recorded.
              </p>
            ) : (
              <ul className="mt-2 space-y-2">
                {selected.payments.map((p) => (
                  <li
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm"
                  >
                    <div>
                      <p className="font-medium">{formatINR(p.amount)}</p>
                      <p className="text-xs text-white/40">
                        {formatDateTime(p.createdAt)} · {p.method}
                      </p>
                    </div>
                    <Badge
                      tone={p.status === "SUCCESS" ? "success" : p.status === "PENDING" ? "warning" : "danger"}
                    >
                      {p.status}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
