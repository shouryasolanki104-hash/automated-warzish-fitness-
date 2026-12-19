"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

export function SignOutButton({ className }: { className?: string }) {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/" })}
      className={className ?? "btn-ghost text-xs"}
    >
      <LogOut className="h-4 w-4" /> Sign out
    </button>
  );
}
