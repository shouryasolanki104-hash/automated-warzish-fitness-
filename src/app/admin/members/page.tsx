import { MembersTable } from "@/components/admin/MembersTable";

export const dynamic = "force-dynamic";

export default function AdminMembersPage() {
  return (
    <div>
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Admin</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">Members</h1>
        <p className="mt-1.5 text-sm text-white/50">
          Search, sort and filter every member. New signups appear here within seconds.
        </p>
      </div>
      <MembersTable />
    </div>
  );
}
