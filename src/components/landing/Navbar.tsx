"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/ui";

const LINKS = [
  { label: "Home", href: "/home#home" },
  { label: "Pricing", href: "/pricing" },
  { label: "Contact Info", href: "/home#contact" },
  { label: "FAQs", href: "/home#faqs" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { data: session } = useSession();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled ? "border-b border-white/10 bg-black/75 backdrop-blur-xl" : "bg-transparent"
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link href="/home" aria-label="Warzish Fitness Club home">
          <Logo />
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-white/70 transition hover:bg-white/[0.06] hover:text-white"
            >
              {l.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-2 md:flex">
          {session?.user ? (
            <Link
              href={session.user.role === "ADMIN" ? "/admin" : "/dashboard"}
              className="btn-primary px-4 py-2.5"
            >
              {session.user.role === "ADMIN" ? "Admin Panel" : "My Dashboard"}
            </Link>
          ) : (
            <>
              <Link href="/" className="btn-ghost">
                Sign In
              </Link>
              <Link href="/pricing" className="btn-primary px-4 py-2.5">
                Join Now
              </Link>
            </>
          )}
        </div>

        <button
          className="rounded-lg p-2 text-white/80 transition hover:bg-white/10 md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-white/10 bg-black/95 px-5 pb-5 pt-3 backdrop-blur-xl md:hidden">
          <div className="flex flex-col gap-1">
            {LINKS.map((l) => (
              <Link
                key={l.label}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-white/80 transition hover:bg-white/[0.06] hover:text-white"
              >
                {l.label}
              </Link>
            ))}
            <div className="mt-3 flex gap-2">
              {session?.user ? (
                <Link
                  href={session.user.role === "ADMIN" ? "/admin" : "/dashboard"}
                  className="btn-primary flex-1"
                  onClick={() => setOpen(false)}
                >
                  {session.user.role === "ADMIN" ? "Admin Panel" : "My Dashboard"}
                </Link>
              ) : (
                <>
                  <Link href="/" className="btn-outline flex-1" onClick={() => setOpen(false)}>
                    Sign In
                  </Link>
                  <Link href="/pricing" className="btn-primary flex-1" onClick={() => setOpen(false)}>
                    Join Now
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
