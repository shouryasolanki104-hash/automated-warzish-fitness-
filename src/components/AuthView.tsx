"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn, getSession } from "next-auth/react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { ArrowRight, Dumbbell, Eye, EyeOff, Lock, Mail, Phone, ShieldCheck, Sparkles, User } from "lucide-react";
import { Logo, Button } from "@/components/ui";
import { isValidEmail } from "@/lib/utils";

type Mode = "signin" | "signup";

export function AuthView() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function switchMode(next: Mode) {
    setMode(next);
    setError("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      if (mode === "signup") {
        if (name.trim().length < 2) {
          setError("Please enter your full name.");
          setLoading(false);
          return;
        }
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, phone, password }),
        });
        const data = (await res.json()) as { error?: string };
        if (!res.ok) {
          setError(data.error || "Could not create the account.");
          setLoading(false);
          return;
        }
        toast.success("Account created. Signing you in...");
      }

      const result = await signIn("credentials", {
        redirect: false,
        email: email.toLowerCase().trim(),
        password,
      });

      if (!result || result.error) {
        setError("Invalid email or password. Please try again.");
        setLoading(false);
        return;
      }

      const session = await getSession();
      const role = session?.user?.role;
      toast.success(`Welcome${session?.user?.name ? ", " + session.user.name.split(" ")[0] : ""}!`);
      router.push(role === "ADMIN" ? "/admin" : "/dashboard");
      router.refresh();
    } catch {
      setError("Something went wrong. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen overflow-hidden bg-black">
      {/* Animated background: floating blobs + grid */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute -left-40 -top-40 h-[34rem] w-[34rem] animate-blob rounded-full bg-accent/20 blur-[120px]" />
        <div className="absolute -bottom-48 -right-32 h-[30rem] w-[30rem] animate-blob rounded-full bg-emerald-400/10 blur-[110px] [animation-delay:4s]" />
        <div className="absolute left-1/2 top-1/3 h-72 w-72 animate-float-slow rounded-full bg-lime-300/10 blur-[90px]" />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
            WebkitMaskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
          }}
        />
      </div>

      {/* Left showcase panel (desktop) */}
      <section className="relative z-10 hidden w-[52%] flex-col justify-between p-12 lg:flex xl:p-16">
        <Logo />

        <div className="relative">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="chip mb-6 border-accent/30 bg-accent/10 text-accent">
              <Sparkles className="h-3.5 w-3.5" /> Mahalaxmi Nagar, Indore
            </span>
            <h1 className="font-display text-5xl font-bold leading-[1.05] tracking-tight xl:text-6xl">
              Train smart.
              <br />
              <span className="text-gradient">Leave stronger.</span>
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-white/60">
              One place for your membership, payments and progress. Join Warzish Fitness Club online,
              pay securely and get your membership active in seconds.
            </p>
          </motion.div>

          {/* 3D floating preview cards */}
          <div className="relative mt-12 h-56" style={{ perspective: "1000px" }}>
            <motion.div
              className="glass absolute left-0 top-2 w-60 p-4 shadow-glow-sm"
              style={{ transform: "rotateY(14deg) rotateX(4deg)" }}
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            >
              <div className="flex items-center gap-2 text-xs text-white/55">
                <Dumbbell className="h-4 w-4 text-accent" /> Active members
              </div>
              <p className="mt-2 font-display text-3xl font-bold">Live</p>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-3/4 rounded-full bg-accent" />
              </div>
            </motion.div>
            <motion.div
              className="glass absolute left-44 top-20 w-64 p-4"
              style={{ transform: "rotateY(10deg) rotateX(-2deg)" }}
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
            >
              <div className="flex items-center justify-between text-xs text-white/55">
                <span>Payment received</span>
                <span className="rounded-full bg-accent/15 px-2 py-0.5 font-semibold text-accent">SUCCESS</span>
              </div>
              <p className="mt-2 font-display text-2xl font-bold">₹2,400</p>
              <p className="mt-1 text-xs text-white/45">Thank-you message sent on WhatsApp</p>
            </motion.div>
          </div>
        </div>

        <div className="flex items-center gap-6 text-xs text-white/45">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-accent" /> Secure sign in
          </span>
          <span>Mon–Sat 6 am – 11:30 pm</span>
          <span>074155 66680</span>
        </div>
      </section>

      {/* Right: auth card */}
      <section className="relative z-10 flex w-full items-center justify-center p-5 lg:w-[48%] lg:p-10">
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="glass-strong w-full max-w-md p-7 shadow-2xl sm:p-9"
        >
          <div className="mb-7 lg:hidden">
            <Logo />
          </div>

          <div className="mb-7">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              {mode === "signin" ? "Welcome back" : "Join the club"}
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight">
              {mode === "signin" ? "Sign in to your account" : "Create your account"}
            </h2>
            <p className="mt-2 text-sm text-white/50">
              {mode === "signin"
                ? "Members open their dashboard. Admins open the gym panel."
                : "Create a member account, then pick a membership plan."}
            </p>
          </div>

          {/* Mode toggle */}
          <div className="mb-6 grid grid-cols-2 rounded-xl border border-white/10 bg-white/[0.03] p-1">
            <button
              type="button"
              onClick={() => switchMode("signin")}
              className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                mode === "signin" ? "bg-accent text-black" : "text-white/60 hover:text-white"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode("signup")}
              className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                mode === "signup" ? "bg-accent text-black" : "text-white/60 hover:text-white"
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {mode === "signup" && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}>
                <label className="label" htmlFor="name">
                  Full name
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
                  <input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Shourya Solanki"
                    className="input-dark pl-10"
                    autoComplete="name"
                  />
                </div>
              </motion.div>
            )}

            <div>
              <label className="label" htmlFor="email">
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="input-dark pl-10"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            {mode === "signup" && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}>
                <label className="label" htmlFor="phone">
                  Phone (optional)
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
                  <input
                    id="phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="98765 43210"
                    className="input-dark pl-10"
                    autoComplete="tel"
                  />
                </div>
              </motion.div>
            )}

            <div>
              <label className="label" htmlFor="password">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="input-dark px-10"
                  autoComplete={mode === "signin" ? "current-password" : "new-password"}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-white/40 transition hover:text-white"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {mode === "signin" && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    toast.info("Password reset is handled at the front desk. Call 074155 66680.")
                  }
                  className="text-xs font-medium text-accent/90 transition hover:text-accent"
                >
                  Forgot password?
                </button>
              </div>
            )}

            {error && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                role="alert"
                className="rounded-xl border border-red-400/25 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300"
              >
                {error}
              </motion.p>
            )}

            <Button type="submit" loading={loading} className="w-full py-3.5 text-base">
              {!loading && <ArrowRight className="h-4 w-4" />}
              {mode === "signin" ? "Sign In" : "Create Account & Sign In"}
            </Button>
          </form>

          <div className="mt-6 rounded-xl border border-white/10 bg-white/[0.03] p-3.5 text-xs leading-relaxed text-white/55">
            <p className="font-semibold text-white/75">Demo accounts</p>
            <p className="mt-1">
              Admin: <span className="text-accent">admin@warzishgym.in</span> / Admin@123
            </p>
            <p>
              Member: <span className="text-accent">member@warzishgym.in</span> / Member@123
            </p>
          </div>

          <p className="mt-6 text-center text-sm text-white/50">
            Just browsing?{" "}
            <Link href="/home" className="font-semibold text-accent transition hover:text-accent-soft">
              Continue as guest →
            </Link>
          </p>
        </motion.div>
      </section>
    </main>
  );
}
