"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Dumbbell, HeartPulse, Lightbulb } from "lucide-react";

type MuscleKey =
  | "shoulders"
  | "chest"
  | "biceps"
  | "triceps"
  | "core"
  | "glutes"
  | "quads"
  | "calves"
  | "cardio";

type MuscleInfo = {
  label: string;
  machines: { name: string; tip: string }[];
  note: string;
};

const MUSCLES: Record<MuscleKey, MuscleInfo> = {
  shoulders: {
    label: "Shoulders",
    note: "Builds round, stable shoulders.",
    machines: [
      { name: "Shoulder Press Machine", tip: "Keep your back on the pad. Press up without locking the elbows." },
      { name: "Dumbbell Lateral Raise", tip: "Lead with the elbows. Stop at shoulder height." },
      { name: "Cable Face Pull", tip: "Pull toward your forehead and squeeze the rear shoulders." },
    ],
  },
  chest: {
    label: "Chest",
    note: "Pressing power for the upper body.",
    machines: [
      { name: "Bench Press", tip: "Pull your shoulder blades back and down. Lower the bar to mid-chest." },
      { name: "Pec Deck (Chest Fly)", tip: "Keep a soft bend in the elbows. Do not let the weight slam." },
      { name: "Cable Crossover", tip: "Step forward and squeeze for one second at the centre." },
    ],
  },
  biceps: {
    label: "Biceps",
    note: "Strong arms for pulling and lifting.",
    machines: [
      { name: "Cable Curl", tip: "Keep elbows pinned to your sides. Do not swing your body." },
      { name: "Preacher Curl", tip: "Lower slowly for three seconds. Use light weight." },
      { name: "Dumbbell Curl", tip: "Turn your palm up as you lift. Full range, no jerking." },
    ],
  },
  triceps: {
    label: "Triceps",
    note: "Bigger arms and stronger presses.",
    machines: [
      { name: "Rope Pushdown", tip: "Keep elbows fixed. Split the rope at the bottom." },
      { name: "Overhead Cable Extension", tip: "Keep elbows close to your head and move slowly." },
      { name: "Bench Dips", tip: "Keep your back close to the bench. Do not drop too low." },
    ],
  },
  core: {
    label: "Core / Abs",
    note: "A strong middle protects the back.",
    machines: [
      { name: "Cable Crunch", tip: "Curl down with your abs, not your arms. Move slowly." },
      { name: "Captain's Chair Knee Raise", tip: "Avoid swinging. Lift knees to hip height." },
      { name: "Plank", tip: "Squeeze glutes and keep a straight line from head to heels." },
    ],
  },
  glutes: {
    label: "Glutes & Hamstrings",
    note: "Drive, posture and lower-body strength.",
    machines: [
      { name: "Leg Curl", tip: "Keep hips down on the pad. Curl smoothly and hold at the top." },
      { name: "Romanian Deadlift", tip: "Push hips back, keep the back flat and feel the stretch in the hamstrings." },
      { name: "Hip Thrust", tip: "Drive through the heels and squeeze glutes at the top." },
    ],
  },
  quads: {
    label: "Quads",
    note: "Your front thigh muscles for squats and stairs.",
    machines: [
      { name: "Leg Press", tip: "Feet shoulder-width. Never let your lower back lift off the pad." },
      { name: "Leg Extension", tip: "Pause at the top for one second. Lower slowly." },
      { name: "Hack Squat", tip: "Keep knees in line with toes. Go as deep as feels safe." },
    ],
  },
  calves: {
    label: "Calves",
    note: "Small muscles that need slow, full reps.",
    machines: [
      { name: "Standing Calf Raise", tip: "Pause one second at the bottom stretch and at the top squeeze." },
      { name: "Seated Calf Raise", tip: "Use light weight and high reps (12–20)." },
      { name: "Leg Press Calf Raise", tip: "Push the platform with the balls of your feet only." },
    ],
  },
  cardio: {
    label: "Heart & Cardio",
    note: "Stamina, fat loss and recovery.",
    machines: [
      { name: "Treadmill", tip: "Start at 5 minutes easy. Add one minute each week." },
      { name: "Spin Bike", tip: "Set the saddle at hip height. Keep a smooth pedal stroke." },
      { name: "Cross Trainer", tip: "Stay tall and push and pull with both arms." },
      { name: "Rowing Machine", tip: "Push with the legs first, then lean back and pull the handle." },
    ],
  },
};

const CHIPS: { key: MuscleKey; label: string }[] = [
  { key: "shoulders", label: "Shoulders" },
  { key: "chest", label: "Chest" },
  { key: "biceps", label: "Biceps" },
  { key: "triceps", label: "Triceps" },
  { key: "core", label: "Core / Abs" },
  { key: "glutes", label: "Glutes & Hamstrings" },
  { key: "quads", label: "Quads" },
  { key: "calves", label: "Calves" },
  { key: "cardio", label: "Cardio" },
];

const BASE = "#1b1b21";
const STROKE = "#2e2e38";
const DIM = "#15151a";
const ACTIVE = "#b8ff2c";

export function MuscleMap() {
  const [selected, setSelected] = useState<MuscleKey | null>(null);

  const isOn = (k: MuscleKey) => selected === k;
  const zoneProps = (k: MuscleKey) => ({
    fill: isOn(k) ? ACTIVE : BASE,
    stroke: isOn(k) ? ACTIVE : STROKE,
    strokeWidth: 1.5,
    className: "cursor-pointer transition-[fill,stroke] duration-200 hover:opacity-90 focus:outline-none",
    tabIndex: 0,
    role: "button" as const,
    "aria-label": `Show machines for ${MUSCLES[k].label}`,
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setSelected(k);
      }
    },
  });

  return (
    <section id="muscle-map" className="relative py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="chip border-accent/30 bg-accent/10 text-accent">
            <Dumbbell className="h-3.5 w-3.5" /> Train smart
          </span>
          <h2 className="mt-5 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Tap a <span className="text-accent">muscle</span>
          </h2>
          <p className="mt-4 text-white/55">
            Pick a muscle group and see the machines that train it, with a tip for each.
          </p>
        </div>

        <div className="mt-14 grid items-start gap-8 lg:grid-cols-[minmax(0,380px)_1fr]">
          {/* Interactive body map */}
          <div className="glass-strong relative mx-auto w-full max-w-[380px] p-6">
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/10 blur-3xl" />
            <svg
              viewBox="0 0 220 440"
              className="relative mx-auto h-[420px] w-auto select-none"
              role="img"
              aria-label="Body map. Tap a muscle group to see machines."
            >
              <defs>
                <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* non-interactive body parts */}
              <circle cx="110" cy="32" r="21" fill={DIM} stroke={STROKE} strokeWidth="1.5" />
              <rect x="99" y="52" width="22" height="14" rx="5" fill={DIM} stroke={STROKE} strokeWidth="1.5" />
              <rect x="84" y="216" width="52" height="24" rx="11" fill={DIM} stroke={STROKE} strokeWidth="1.5" />
              <ellipse cx="46" cy="198" rx="10" ry="26" fill={DIM} stroke={STROKE} strokeWidth="1.5" />
              <ellipse cx="174" cy="198" rx="10" ry="26" fill={DIM} stroke={STROKE} strokeWidth="1.5" />
              <ellipse cx="87" cy="418" rx="15" ry="8" fill={DIM} stroke={STROKE} strokeWidth="1.5" />
              <ellipse cx="133" cy="418" rx="15" ry="8" fill={DIM} stroke={STROKE} strokeWidth="1.5" />

              {/* clickable muscle zones */}
              <g filter={selected ? "url(#glow)" : undefined}>
                <ellipse
                  cx="74"
                  cy="92"
                  rx="21"
                  ry="18"
                  {...zoneProps("shoulders")}
                  onClick={() => setSelected("shoulders")}
                />
                <ellipse
                  cx="146"
                  cy="92"
                  rx="21"
                  ry="18"
                  {...zoneProps("shoulders")}
                  onClick={() => setSelected("shoulders")}
                />
                <ellipse
                  cx="91"
                  cy="116"
                  rx="19"
                  ry="17"
                  {...zoneProps("chest")}
                  onClick={() => setSelected("chest")}
                />
                <ellipse
                  cx="129"
                  cy="116"
                  rx="19"
                  ry="17"
                  {...zoneProps("chest")}
                  onClick={() => setSelected("chest")}
                />
                {/* arms: biceps (upper) */}
                <ellipse
                  cx="52"
                  cy="140"
                  rx="12"
                  ry="26"
                  {...zoneProps("biceps")}
                  onClick={() => setSelected("biceps")}
                  transform="rotate(8 52 140)"
                />
                <ellipse
                  cx="168"
                  cy="140"
                  rx="12"
                  ry="26"
                  {...zoneProps("biceps")}
                  onClick={() => setSelected("biceps")}
                  transform="rotate(-8 168 140)"
                />
                {/* triceps: outer/back side hint */}
                <ellipse
                  cx="41"
                  cy="146"
                  rx="6"
                  ry="20"
                  {...zoneProps("triceps")}
                  onClick={() => setSelected("triceps")}
                  transform="rotate(8 41 146)"
                />
                <ellipse
                  cx="179"
                  cy="146"
                  rx="6"
                  ry="20"
                  {...zoneProps("triceps")}
                  onClick={() => setSelected("triceps")}
                  transform="rotate(-8 179 146)"
                />
                {/* core / abs */}
                <rect
                  x="92"
                  y="138"
                  width="36"
                  height="74"
                  rx="13"
                  {...zoneProps("core")}
                  onClick={() => setSelected("core")}
                />
                {/* glutes & hamstrings (hips) */}
                <rect
                  x="86"
                  y="246"
                  width="48"
                  height="18"
                  rx="9"
                  {...zoneProps("glutes")}
                  onClick={() => setSelected("glutes")}
                />
                {/* quads */}
                <ellipse
                  cx="88"
                  cy="292"
                  rx="18"
                  ry="42"
                  {...zoneProps("quads")}
                  onClick={() => setSelected("quads")}
                />
                <ellipse
                  cx="132"
                  cy="292"
                  rx="18"
                  ry="42"
                  {...zoneProps("quads")}
                  onClick={() => setSelected("quads")}
                />
                {/* calves */}
                <ellipse
                  cx="88"
                  cy="368"
                  rx="12"
                  ry="32"
                  {...zoneProps("calves")}
                  onClick={() => setSelected("calves")}
                />
                <ellipse
                  cx="132"
                  cy="368"
                  rx="12"
                  ry="32"
                  {...zoneProps("calves")}
                  onClick={() => setSelected("calves")}
                />
              </g>

              {/* cardio marker */}
              <g
                className="cursor-pointer"
                onClick={() => setSelected("cardio")}
                role="button"
                tabIndex={0}
                aria-label="Show cardio machines"
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelected("cardio");
                  }
                }}
              >
                <circle cx="183" cy="42" r="17" fill={isOn("cardio") ? ACTIVE : "#101014"} stroke={isOn("cardio") ? ACTIVE : "#3a3a46"} strokeWidth="1.5" />
                <path
                  d="M183 51c-6-3.5-9-6.5-9-10.2a4.4 4.4 0 0 1 9-1 4.4 4.4 0 0 1 9 1c0 3.7-3 6.7-9 10.2Z"
                  fill={isOn("cardio") ? "#000" : "#b8ff2c"}
                />
              </g>
            </svg>

            {/* Muscle chips */}
            <div className="relative mt-4 flex flex-wrap justify-center gap-2">
              {CHIPS.map((c) => (
                <button
                  key={c.key}
                  onClick={() => setSelected(c.key)}
                  aria-pressed={selected === c.key}
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                    selected === c.key
                      ? "border-accent bg-accent text-black"
                      : "border-white/10 bg-white/[0.04] text-white/70 hover:border-accent/40 hover:text-white"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* Details panel */}
          <div className="glass-strong min-h-[420px] p-6 sm:p-8">
            <AnimatePresence mode="wait">
              {!selected ? (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex h-full min-h-[340px] flex-col items-center justify-center text-center"
                >
                  <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-accent/25 bg-accent/10 text-accent">
                    <HeartPulse className="h-7 w-7" />
                  </span>
                  <p className="mt-5 font-display text-2xl font-bold">Choose a muscle group to begin</p>
                  <p className="mt-2 max-w-sm text-sm text-white/50">
                    Tap a glowing zone on the body map or pick a chip. You will see the machines we
                    have on the floor and one coaching tip for each.
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key={selected}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
                        {MUSCLES[selected].label}
                      </p>
                      <h3 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
                        Machines that train it
                      </h3>
                      <p className="mt-1 text-sm text-white/50">{MUSCLES[selected].note}</p>
                    </div>
                    <span className="chip border-accent/25 bg-accent/10 text-accent">
                      <Dumbbell className="h-3.5 w-3.5" /> {MUSCLES[selected].machines.length} machines
                    </span>
                  </div>

                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    {MUSCLES[selected].machines.map((m, i) => (
                      <motion.div
                        key={m.name}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.06 }}
                        className="rounded-2xl border border-white/10 bg-white/[0.035] p-4 transition hover:border-accent/30 hover:bg-white/[0.055]"
                      >
                        <p className="flex items-center gap-2 font-semibold">
                          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-accent/15 text-[11px] font-bold text-accent">
                            {i + 1}
                          </span>
                          {m.name}
                        </p>
                        <p className="mt-2.5 flex items-start gap-2 text-sm leading-relaxed text-white/60">
                          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                          {m.tip}
                        </p>
                      </motion.div>
                    ))}
                  </div>

                  <p className="mt-6 text-xs text-white/40">
                    Ask a coach to show you the machine on the floor. Form comes first, heavier
                    weights come later.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
