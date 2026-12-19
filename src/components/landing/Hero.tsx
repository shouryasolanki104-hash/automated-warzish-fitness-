"use client";

import Link from "next/link";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowRight, Bot, Play, ShieldCheck, Star, TrendingUp, Users } from "lucide-react";

const VIDEO_URL = process.env.NEXT_PUBLIC_BG_VIDEO_URL || "";

const STATS = [
  { value: "4.9 ★", label: "Fitpass rating" },
  { value: "17.5", label: "Hours open, Mon–Sat" },
  { value: "5+", label: "Training zones" },
  { value: "1 place", label: "Plans, payments & progress" },
];

export function Hero() {
  // Subtle 3D tilt that follows the pointer
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-10, 10]), { stiffness: 120, damping: 18 });
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [8, -8]), { stiffness: 120, damping: 18 });

  function onMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  }
  function onLeave() {
    mx.set(0);
    my.set(0);
  }

  return (
    <section id="home" className="relative flex min-h-[100svh] items-center overflow-hidden pt-24">
      {/* CSS animated backdrop (always on, GPU friendly) */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute -left-32 top-10 h-[32rem] w-[32rem] animate-blob rounded-full bg-accent/20 blur-[130px] will-change-transform" />
        <div className="absolute bottom-0 right-0 h-[28rem] w-[28rem] animate-blob rounded-full bg-emerald-400/10 blur-[120px] [animation-delay:5s] will-change-transform" />
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
            maskImage: "radial-gradient(ellipse at 50% 40%, black 20%, transparent 72%)",
            WebkitMaskImage: "radial-gradient(ellipse at 50% 40%, black 20%, transparent 72%)",
          }}
        />
      </div>

      {/* Optional background video (set NEXT_PUBLIC_BG_VIDEO_URL in .env) */}
      {VIDEO_URL && (
        <video
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
          style={{ transform: "translateZ(0)", willChange: "transform" }}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          poster=""
          aria-hidden
        >
          <source src={VIDEO_URL} type="video/mp4" />
        </video>
      )}
      {/* Readability overlays */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/70 via-black/45 to-black" aria-hidden />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(0,0,0,0.55)_100%)]" aria-hidden />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-14 px-5 pb-20 pt-10 sm:px-8 lg:grid-cols-[1.05fr_0.95fr]">
        {/* Copy */}
        <div>
          <motion.span
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="chip border-accent/30 bg-accent/10 text-accent"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            Warzish Fitness Club · Mahalaxmi Nagar, Indore
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08 }}
            className="mt-6 font-display text-5xl font-bold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl"
          >
            Built for people
            <br />
            who <span className="text-accent drop-shadow-[0_0_28px_rgba(184,255,44,0.45)]">show up.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.16 }}
            className="mt-6 max-w-xl text-base leading-relaxed text-white/65 sm:text-lg"
          >
            Strength, cardio, Zumba and coaching under one roof. Join online, pay securely, and get
            your membership activated with a thank-you message in seconds.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.24 }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <Link href="/pricing" className="btn-primary px-6 py-3.5 text-base">
              Join Now <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/home#muscle-map" className="btn-outline px-6 py-3.5 text-base">
              <Play className="h-4 w-4 text-accent" /> Explore the club
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.32 }}
            className="mt-10 grid grid-cols-2 gap-x-8 gap-y-5 sm:grid-cols-4"
          >
            {STATS.map((s) => (
              <div key={s.label}>
                <p className="font-display text-2xl font-bold text-white">{s.value}</p>
                <p className="mt-0.5 text-xs text-white/45">{s.label}</p>
              </div>
            ))}
          </motion.div>
        </div>

        {/* 3D preview stack */}
        <div
          className="relative hidden min-h-[430px] lg:block"
          style={{ perspective: "1200px" }}
          onMouseMove={onMove}
          onMouseLeave={onLeave}
        >
          <motion.div
            style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
            className="relative mx-auto h-[430px] w-full max-w-md"
          >
            {/* Rotating decorative ring */}
            <div className="absolute left-1/2 top-1/2 -z-10 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 animate-spin-slow rounded-full border border-dashed border-accent/25" />
            <div className="absolute left-1/2 top-1/2 -z-10 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/10 blur-3xl" />

            {/* Main dashboard card */}
            <div
              className="glass-strong absolute left-1/2 top-1/2 w-[350px] -translate-x-1/2 -translate-y-1/2 p-5 shadow-2xl"
              style={{ transform: "translate(-50%, -50%) translateZ(60px)" }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-white/45">This month</p>
                  <p className="font-display text-3xl font-bold">
                    ₹<span className="text-accent">86,400</span>
                  </p>
                </div>
                <span className="chip border-emerald-400/25 bg-emerald-400/10 text-emerald-300">
                  <TrendingUp className="h-3.5 w-3.5" /> +18%
                </span>
              </div>
              {/* Mini bar chart */}
              <div className="mt-5 flex h-24 items-end gap-2">
                {[38, 52, 44, 66, 58, 82, 70, 96].map((h, i) => (
                  <div key={i} className="flex-1 overflow-hidden rounded-t-md bg-white/[0.06]">
                    <div
                      className={`w-full rounded-t-md ${i === 7 ? "bg-accent" : "bg-white/15"}`}
                      style={{ height: `${h}%`, marginTop: `${100 - h}%` }}
                    />
                  </div>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-white/[0.04] p-3">
                  <Users className="h-4 w-4 text-accent" />
                  <p className="mt-1.5 text-sm font-semibold">Active members</p>
                  <p className="text-xs text-white/45">Live count in admin</p>
                </div>
                <div className="rounded-xl bg-white/[0.04] p-3">
                  <Bot className="h-4 w-4 text-accent" />
                  <p className="mt-1.5 text-sm font-semibold">AI assistant</p>
                  <p className="text-xs text-white/45">Answers 24 × 7</p>
                </div>
              </div>
            </div>

            {/* Floating chip cards */}
            <motion.div
              className="glass absolute -left-4 top-4 flex items-center gap-2.5 px-4 py-3 shadow-glow-sm"
              style={{ transform: "translateZ(110px)" }}
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-black">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-semibold">Payment received</p>
                <p className="text-[11px] text-white/45">Thank-you sent ✓</p>
              </div>
            </motion.div>

            <motion.div
              className="glass absolute -right-2 bottom-6 px-4 py-3 shadow-lg"
              style={{ transform: "translateZ(90px)" }}
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
            >
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 fill-accent text-accent" />
                <p className="text-sm font-semibold">4.9 on Fitpass</p>
              </div>
              <p className="mt-0.5 text-[11px] text-white/45">Rated by our members</p>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Scroll hint */}
      <div className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 md:block">
        <div className="flex h-9 w-6 items-start justify-center rounded-full border border-white/20 p-1.5">
          <motion.span
            className="h-1.5 w-1.5 rounded-full bg-accent"
            animate={{ y: [0, 12, 0], opacity: [1, 0.3, 1] }}
            transition={{ duration: 1.8, repeat: Infinity }}
          />
        </div>
      </div>
    </section>
  );
}
