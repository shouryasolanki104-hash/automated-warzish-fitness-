import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { auth } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/");

  // Locked area: MEMBER accounts get "Access Denied"
  if (session.user.role !== "ADMIN") {
    return (
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black px-5">
        <div className="pointer-events-none absolute -left-32 top-10 h-96 w-96 animate-blob rounded-full bg-red-500/15 blur-[120px]" />
        <div className="glass-strong relative w-full max-w-md p-8 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-red-400/25 bg-red-500/10 text-red-400">
            <ShieldAlert className="h-8 w-8" />
          </span>
          <h1 className="mt-5 font-display text-3xl font-bold">Access Denied</h1>
          <p className="mt-2 text-sm text-white/55">
            This page is locked and only available to gym administrators.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            <Link href="/dashboard" className="btn-primary flex-1">
              Go to my dashboard
            </Link>
            <Link href="/home" className="btn-outline flex-1">
              Back to home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return <AdminShell adminName={session.user.name ?? "Admin"}>{children}</AdminShell>;
}
