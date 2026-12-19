// ═══════════════════════════════════════════════════════════════
// WARZISH FITNESS CLUB — ONE-FILE PROJECT GENERATOR
// Run: node setup.mjs   → creates every file of the full-stack site
// ═══════════════════════════════════════════════════════════════
import { mkdirSync, writeFileSync } from "fs";
import { dirname } from "path";

const files = {
// ── ROOT ──
"package.json": JSON.stringify({
  name: "warzish-fitness-club", version: "1.0.0", private: true,
  scripts: { dev: "next dev", build: "next build", start: "next start", "prisma:migrate": "prisma migrate dev", "db:seed": "tsx prisma/seed.ts" },
  dependencies: {
    "@prisma/client": "^5.19.1", "@react-three/fiber": "^8.17.10", "@react-three/drei": "^9.114.3",
    bcryptjs: "^2.4.3", clsx: "^2.1.1", "framer-motion": "^11.11.17", "lucide-react": "^0.454.0",
    next: "14.2.18", "next-auth": "^4.24.8", openai: "^4.70.2", razorpay: "^2.9.5",
    react: "^18.3.1", "react-dom": "^18.3.1", recharts: "^2.13.3", sonner: "^1.7.0",
    "tailwind-merge": "^2.5.4", three: "^0.169.0", twilio: "^5.3.1", zod: "^3.23.8"
  },
  devDependencies: { "@types/node": "^20", "@types/react": "^18", "@types/react-dom": "^18", "@types/three": "^0.169.0", autoprefixer: "^10", postcss: "^8", prisma: "^5.19.1", tailwindcss: "^3.4.14", tailwindcss-animate: "^1.0.7", tsx: "^4.19.1", typescript: "^5" }
}, null, 2),

"tsconfig.json": JSON.stringify({
  compilerOptions: { lib: ["dom","dom.iterable","esnext"], allowJs: true, skipLibCheck: true, strict: true, noEmit: true, esModuleInterop: true, module: "esnext", moduleResolution: "bundler", resolveJsonModule: true, isolatedModules: true, jsx: "preserve", incremental: true, plugins: [{ name: "next" }], paths: { "@/*": ["./src/*"] } },
  include: ["next-env.d.ts","**/*.ts","**/*.tsx",".next/types/**/*.ts"], exclude: ["node_modules"]
}, null, 2),

"next.config.mjs": `/** @type {import('next').NextConfig} */
const nextConfig = { swcMinify: true, reactStrictMode: true };
export default nextConfig;`,

"tailwind.config.ts": `import type { Config } from "tailwindcss";
const config: Config = {
  darkMode: ["class"], content: ["./src/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: { bg:"#0A0A0A", "bg-card":"#111111", "bg-input":"#0F0F0F", "border-base":"rgba(255,255,255,0.08)", "border-accent":"rgba(200,243,29,0.35)", accent:"#C8F31D", "accent-hover":"#D8FF3A", "text-secondary":"#9A9A9A", "text-muted":"#6B6B6B" },
    borderRadius: { card:"24px", inner:"16px" },
    boxShadow: { glow:"0 0 24px rgba(200,243,29,0.4)", card:"0 4px 32px rgba(0,0,0,0.4)", "card-featured":"0 0 48px rgba(200,243,29,0.12)" },
    keyframes: { "pulse-dot": {"0%,100%":{opacity:"1"},"50%":{opacity:"0.4"}}, pulseRing: {"0%":{transform:"scale(1)",opacity:"0.6"},"100%":{transform:"scale(1.8)",opacity:"0"}} },
    animation: { "pulse-dot":"pulse-dot 2s infinite", pulseRing:"pulseRing 2s cubic-bezier(0.22,1,0.36,1) infinite" },
  } },
  plugins: [require("tailwindcss-animate")]
};
export default config;`,

"postcss.config.mjs": `export default { plugins: { tailwindcss: {}, autoprefixer: {} } };`,

".env.example": `DATABASE_URL="postgresql://user:pass@host:5432/warzish?sslmode=require"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="REPLACE_WITH_openssl_rand_base64_32"
PHONE_ENCRYPTION_KEY="REPLACE_WITH_RANDOM_32_CHARS"
RAZORPAY_KEY_ID="rzp_test_REPLACE"
RAZORPAY_KEY_SECRET="REPLACE"
OPENAI_API_KEY="sk-REPLACE"
TWILIO_ACCOUNT_SID="AC_REPLACE"
TWILIO_AUTH_TOKEN="REPLACE"
TWILIO_WHATSAPP_FROM="whatsapp:+14155238886"
TWILIO_SMS_FROM="+1REPLACE"
ADMIN_NOTIFY_PHONE="+917415566680"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
CRON_SECRET="REPLACE"`,

".gitignore": `node_modules\n.next\n.env\n.env*.local\n.vercel\n*.tsbuildinfo\nnext-env.d.ts`,

"vercel.json": JSON.stringify({ crons: [{ path: "/api/cron/cleanup", schedule: "0 3 * * *" }] }),

// ── PRISMA ──
"prisma/schema.prisma": `generator client { provider = "prisma-client-js" }
datasource db { provider = "postgresql" url = env("DATABASE_URL") }

enum Role { ADMIN MEMBER }
enum PlanTier { MONTHLY QUARTERLY HALF_YEARLY ANNUAL PT_MONTHLY }
enum PaymentStatus { PAID UNPAID EXPIRED }
enum ConsentPurpose { ACCOUNT_PROCESSING MARKETING }
enum GrievanceStatus { OPEN IN_PROGRESS RESOLVED CLOSED }

model User {
  id String @id @default(cuid())
  email String @unique
  phone String
  passwordHash String
  name String
  role Role @default(MEMBER)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  member Member?
  consents ConsentRecord[]
  grievances Grievance[]
  accounts Account[]
  sessions Session[]
}
model Account {
  id String @id @default(cuid())
  userId String
  type String
  provider String
  providerAccountId String
  refresh_token String?
  access_token String?
  expires_at Int?
  token_type String?
  scope String?
  id_token String?
  session_state String?
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  @@unique([provider, providerAccountId])
}
model Session {
  id String @id @default(cuid())
  sessionToken String @unique
  userId String
  expires DateTime
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}
model VerificationToken {
  identifier String
  token String @unique
  expires DateTime
  @@unique([identifier, token])
}
model Member {
  id String @id @default(cuid())
  userId String @unique
  user User @relation(fields: [userId], references: [id])
  plan PlanTier
  status PaymentStatus @default(PAID)
  startDate DateTime @default(now())
  expiryDate DateTime
  lastPaymentAt DateTime?
  amountPaid Int @default(0)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  payments Payment[]
}
model Payment {
  id String @id @default(cuid())
  memberId String
  member Member @relation(fields: [memberId], references: [id])
  amount Int
  plan PlanTier
  razorpayOrderId String @unique
  razorpayPaymentId String @unique
  razorpaySignature String
  createdAt DateTime @default(now())
}
model ConsentRecord {
  id String @id @default(cuid())
  userId String
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  purpose ConsentPurpose
  given Boolean
  noticeVersion String @default("2026-12-19")
  ipAddress String?
  createdAt DateTime @default(now())
  @@index([userId])
}
model Grievance {
  id String @id @default(cuid())
  referenceNo String @unique
  name String
  email String
  message String
  status GrievanceStatus @default(OPEN)
  adminReply String?
  createdAt DateTime @default(now())
  resolvedAt DateTime?
}
model BreachRecord {
  id String @id @default(cuid())
  discoveredAt DateTime
  nature String
  affectedCount Int
  measures String
  notifiedAt DateTime?
  createdAt DateTime @default(now())
}
model ChatMessage {
  id String @id @default(cuid())
  userId String?
  role String
  content String
  createdAt DateTime @default(now())
  @@index([createdAt])
}`,

"prisma/seed.ts": `import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
const prisma = new PrismaClient();
async function main() {
  const admin = await prisma.user.upsert({
    where: { email: "admin@warzishfitnessclub.com" }, update: {},
    create: { email: "admin@warzishfitnessclub.com", phone: "+919999900001", name: "Warzish Admin", role: "ADMIN", passwordHash: await bcrypt.hash("admin123", 12),
      consents: { create: { purpose: "ACCOUNT_PROCESSING", given: true, ipAddress: "seed" } } },
  });
  const demo = await prisma.user.upsert({
    where: { email: "demo@warzishfitnessclub.com" }, update: {},
    create: { email: "demo@warzishfitnessclub.com", phone: "+919999900002", name: "Demo Member", passwordHash: await bcrypt.hash("member123", 12),
      consents: { create: [{ purpose: "ACCOUNT_PROCESSING", given: true, ipAddress: "seed" }, { purpose: "MARKETING", given: false, ipAddress: "seed" }] },
      member: { create: { plan: "QUARTERLY", status: "PAID", expiryDate: new Date(Date.now() + 90*864e5), lastPaymentAt: new Date(), amountPaid: 2499 } } },
  });
  const m = await prisma.member.findUnique({ where: { userId: demo.id } });
  if (m) for (let i = 0; i < 6; i++) {
    const d = new Date(); d.setMonth(d.getMonth() - i);
    await prisma.payment.upsert({ where: { razorpayPaymentId: "seed_pay_" + i }, update: {},
      create: { memberId: m.id, amount: 2499, plan: "QUARTERLY", razorpayOrderId: "seed_order_" + i, razorpayPaymentId: "seed_pay_" + i, razorpaySignature: "seed", createdAt: d } });
  }
  console.log("✅ Seeded:", admin.email, demo.email);
}
main().catch(console.error).finally(() => prisma.$disconnect());`,

// ── LIB ──
"src/lib/utils.ts": `import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export function cn(...i: ClassValue[]) { return twMerge(clsx(i)); }
export const PLANS = {
  MONTHLY: { name: "Monthly", price: 1200, months: 1, tag: null, perMonth: 1200 },
  QUARTERLY: { name: "Quarterly", price: 2499, months: 3, tag: "MOST POPULAR", perMonth: 833 },
  HALF_YEARLY: { name: "Half-Yearly", price: 4499, months: 6, tag: null, perMonth: 750 },
  ANNUAL: { name: "Annual", price: 7999, months: 12, tag: "BEST VALUE", perMonth: 666 },
  PT_MONTHLY: { name: "PT Monthly", price: 4999, months: 1, tag: null, perMonth: 4999 },
} as const;
export type PlanKey = keyof typeof PLANS;
export const NAP = {
  name: "Warzish Fitness Club", street: "896 R, Nariman Point Road, 897, MR-4",
  locality: "Mahalaxmi Nagar, Indore", region: "Madhya Pradesh", postalCode: "452010",
  phone: "+917415566680", phoneDisplay: "074155 66680",
  whatsapp: "https://wa.me/917415566680",
  maps: "https://www.google.com/maps/search/?api=1&query=Warzish+Fitness+Club+Mahalaxmi+Nagar+Indore",
  geo: { lat: 22.7196, lng: 75.8577 },
  hours: [{ days: "Monday – Saturday", time: "6:00 AM – 11:30 PM" }, { days: "Sunday", time: "9:00 AM – 1:00 PM" }],
};
export function formatINR(p: number) { return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(p); }`,

"src/lib/prisma.ts": `import { PrismaClient } from "@prisma/client";
const g = globalThis as unknown as { prisma?: PrismaClient };
export const prisma = g.prisma ?? new PrismaClient({ log: ["error"] });
if (process.env.NODE_ENV !== "production") g.prisma = prisma;`,

"src/lib/crypto.ts": `import crypto from "crypto";
const KEY = crypto.createHash("sha256").update(process.env.PHONE_ENCRYPTION_KEY || "warzish-dev-key").digest();
export function encryptPhone(plain: string): string {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", KEY, iv);
  const enc = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return [iv.toString("base64"), c.getAuthTag().toString("base64"), enc.toString("base64")].join(".");
}
export function decryptPhone(stored: string): string {
  try {
    const [iv, tag, data] = stored.split(".");
    const d = crypto.createDecipheriv("aes-256-gcm", KEY, Buffer.from(iv, "base64"));
    d.setAuthTag(Buffer.from(tag, "base64"));
    return Buffer.concat([d.update(Buffer.from(data, "base64")), d.final()]).toString("utf8");
  } catch { return stored; }
}`,

"src/lib/auth.ts": `import type { NextAuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";
import { decryptPhone } from "./crypto";
export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt", maxAge: 604800 },
  providers: [Credentials({
    credentials: { email: {}, password: {} },
    async authorize(creds) {
      if (!creds?.email || !creds?.password) return null;
      const u = await prisma.user.findUnique({ where: { email: creds.email.toLowerCase().trim() }, include: { member: true } });
      if (!u || !(await bcrypt.compare(creds.password, u.passwordHash))) return null;
      return { id: u.id, email: u.email, name: u.name, role: u.role, hasMember: !!u.member } as any;
    },
  })],
  callbacks: {
    async jwt({ token, user }) { if (user) { token.role = (user as any).role; token.id = (user as any).id; } return token; },
    async session({ session, token }) { session.user.id = token.id as string; session.user.role = token.role as any; return session; },
  },
  pages: { signIn: "/login" },
};`,

"src/lib/authz.ts": `import { getServerSession } from "next-auth";
import { authOptions } from "./auth";
export class AuthError extends Error { constructor(msg: string, public status: number) { super(msg); } }
export async function requireRole(role: "ADMIN" | "MEMBER") {
  const s = await getServerSession(authOptions);
  if (!s?.user) throw new AuthError("Unauthorized", 401);
  if (role === "ADMIN" && s.user.role !== "ADMIN") throw new AuthError("Forbidden", 403);
  return s;
}`,
"src/lib/authz-note.ts": `// NOTE: middleware alone is NOT authorization. Every API handler must call requireRole().`,

"src/lib/rate-limit.ts": `type B = { hits: number[] };
const buckets = new Map<string, B>();
const LIMITS: Record<string, { max: number; windowMs: number }> = {
  "/api/auth": { max: 10, windowMs: 900000 }, "/api/checkout": { max: 5, windowMs: 900000 },
  "/api/chat": { max: 30, windowMs: 60000 }, "/api/admin": { max: 100, windowMs: 60000 },
  "/api/grievance": { max: 3, windowMs: 3600000 },
};
export function checkRateLimit(route: string, ip: string) {
  const conf = Object.entries(LIMITS).find(([k]) => route.startsWith(k))?.[1] ?? { max: 60, windowMs: 60000 };
  const key = route + ":" + ip; const now = Date.now();
  const b = buckets.get(key) ?? { hits: [] };
  b.hits = b.hits.filter((t) => now - t < conf.windowMs);
  if (b.hits.length >= conf.max) { buckets.set(key, b); return { allowed: false, retryAfter: Math.ceil((conf.windowMs - (now - b.hits[0])) / 1000) }; }
  b.hits.push(now); buckets.set(key, b);
  return { allowed: true, retryAfter: 0 };
}`,
"src/lib/rate-limit-helpers.ts": `export function rateLimitHeaders(rl: { allowed: boolean; retryAfter: number }) {
  return rl.allowed ? {} : { "Retry-After": String(rl.retryAfter) };
}`,

"src/lib/api-error.ts": `import { NextResponse } from "next/server";
import { AuthError } from "./authz";
export function safeError(err: unknown) {
  console.error("[API ERROR]", err);
  if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
  return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
}`,

"src/lib/razorpay.ts": `import crypto from "crypto";
export const RZP_KEY_ID = process.env.RAZORPAY_KEY_ID!;
export async function createOrder(amount: number, receipt: string) {
  const auth = Buffer.from(RZP_KEY_ID + ":" + process.env.RAZORPAY_KEY_SECRET).toString("base64");
  const res = await fetch("https://api.razorpay.com/v1/orders", { method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Basic " + auth },
    body: JSON.stringify({ amount: amount * 100, currency: "INR", receipt }) });
  if (!res.ok) throw new Error("Razorpay order failed");
  return res.json();
}
export function verifySignature(orderId: string, paymentId: string, sig: string) {
  const expected = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!).update(orderId + "|" + paymentId).digest("hex");
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig));
}`,

"src/lib/notify.ts": `import twilio from "twilio";
const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
export async function sendPurchaseThankYou(o: { toPhone: string; memberName: string; planName: string; amount: number; expiryDate: Date }) {
  const msg = "🎉 Congratulations " + o.memberName + "! Your payment of ₹" + o.amount + " for the " + o.planName + " membership at Warzish Fitness Club is CONFIRMED. ✅ Welcome to the family — active until " + o.expiryDate.toLocaleDateString("en-IN") + ". See you on the floor! 💪";
  try {
    await client.messages.create({ from: process.env.TWILIO_WHATSAPP_FROM, to: "whatsapp:" + o.toPhone, body: msg });
    await client.messages.create({ from: process.env.TWILIO_SMS_FROM, to: o.toPhone, body: msg });
    await client.messages.create({ from: process.env.TWILIO_SMS_FROM, to: process.env.ADMIN_NOTIFY_PHONE!, body: "💰 NEW SALE: " + o.memberName + " — " + o.planName + " ₹" + o.amount });
  } catch (e) { console.error("[notify] send failed:", e); }
}`,

"src/lib/openai.ts": `import OpenAI from "openai";
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const SYS = 'You are "Warzy", AI assistant for Warzish Fitness Club, Mahalaxmi Nagar, Indore. Mon–Sat 6AM–11:30PM, Sun 9AM–1PM, phone 074155 66680. Plans: Monthly ₹1200, Quarterly ₹2499, Half-Yearly ₹4499, Annual ₹7999, PT ₹4999/mo. 10,000 sq ft, 4.9★. Answer in English/Hindi/Hinglish, warm and concise.';
export async function chatWithWarzy(messages: { role: string; content: string }[]) {
  const r = await client.chat.completions.create({ model: "gpt-4o-mini", max_tokens: 400, messages: [{ role: "system", content: SYS }, ...messages.slice(-10)] });
  return r.choices[0]?.message?.content ?? "Sorry, try again!";
}`,

// ── APP SHELL ──
"src/app/globals.css": `@tailwind base;
@tailwind components;
@tailwind utilities;
body { background: #0A0A0A; color: #fff; }
::selection { background: #C8F31D; color: #000; }
::-webkit-scrollbar { width: 8px; } ::-webkit-scrollbar-track { background: #0A0A0A; }
::-webkit-scrollbar-thumb { background: #2a2a2a; border-radius: 8px; }
.glass { background: rgba(17,17,17,0.72); backdrop-filter: blur(16px); }`,

"src/app/layout.tsx": `import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import StructuredData from "@/components/seo/StructuredData";
const inter = Inter({ subsets: ["latin"] });
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: "Warzish Fitness Club | Best Gym in Mahalaxmi Nagar, Indore",
  description: "10,000 sq ft AC gym. 4.9★ rated. Plans from ₹666/month. Open 6 AM–11:30 PM. Mahalaxmi Nagar, Indore.",
  openGraph: { title: "Warzish Fitness Club", locale: "en_IN", type: "website" },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className="dark">
      <body className={inter.className + " antialiased bg-bg"}>
        <StructuredData />{children}<Toaster theme="dark" position="bottom-center" richColors />
      </body>
    </html>
  );
}`,

"src/components/seo/StructuredData.tsx": `import { NAP } from "@/lib/utils";
export default function StructuredData() {
  const ld = { "@context": "https://schema.org", "@type": "ExerciseGym", name: NAP.name,
    telephone: NAP.phoneDisplay,
    address: { "@type": "PostalAddress", streetAddress: NAP.street, addressLocality: "Indore", addressRegion: "MP", postalCode: NAP.postalCode, addressCountry: "IN" },
    geo: { "@type": "GeoCoordinates", latitude: NAP.geo.lat, longitude: NAP.geo.lng },
    openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"], opens: "06:00", closes: "23:30" }, { "@type": "OpeningHoursSpecification", dayOfWeek: "Sunday", opens: "09:00", closes: "13:00" }],
    priceRange: "₹₹", aggregateRating: { "@type": "AggregateRating", ratingValue: "4.9", reviewCount: "148" } };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />;
}`,

// ── ANIMATIONS ──
"src/components/landing/animations.tsx": `"use client";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useScroll, useSpring, useInView } from "framer-motion";
import { ChevronDown, MessageCircle } from "lucide-react";
const EASE = [0.22, 1, 0.36, 1] as const;

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  return <motion.div style={{ scaleX }} className="fixed top-0 left-0 right-0 h-[3px] bg-accent origin-left z-[60] shadow-glow" />;
}
export function GlowBlobs() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden -z-10" aria-hidden>
      <motion.div className="absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full bg-accent/10 blur-[120px]" animate={{ x: [0, 60, 0], y: [0, 40, 0] }} transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }} />
      <motion.div className="absolute top-1/3 -right-40 w-[600px] h-[600px] rounded-full bg-accent/[0.06] blur-[140px]" animate={{ x: [0, -70, 0], y: [0, 50, 0] }} transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }} />
    </div>
  );
}
export function Reveal({ children, delay = 0, y = 40, className }: any) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return <motion.div ref={ref} className={className} initial={{ opacity: 0, y }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.9, ease: EASE, delay }}>{children}</motion.div>;
}
export function StatCounter({ value, suffix = "", decimals = 0, label }: any) {
  const ref = useRef(null); const inView = useInView(ref, { once: true });
  const [d, setD] = useState("0");
  useEffect(() => { if (!inView) return; const t0 = performance.now(); let raf: number;
    const tick = (n: number) => { const p = Math.min((n - t0) / 1600, 1); setD((value * (1 - Math.pow(1 - p, 3))).toFixed(decimals)); if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf); }, [inView, value, decimals]);
  return <div ref={ref}><p className="text-3xl md:text-4xl font-extrabold">{d}{suffix}</p><p className="text-xs uppercase tracking-widest text-text-muted mt-1">{label}</p></div>;
}
export function PricingCardAnim({ children, index }: any) {
  return <Reveal delay={index * 0.12} y={50}><motion.div whileHover={{ y: -8 }}>{children}</motion.div></Reveal>;
}
export function MusclePulse({ children }: any) {
  return <motion.div animate={{ scale: [1, 1.08, 1], opacity: [0.75, 1, 0.75] }} transition={{ duration: 2.2, repeat: Infinity }}>{children}</motion.div>;
}
export function useNavShrink() {
  const [s, setS] = useState(false);
  useEffect(() => { const f = () => setS(window.scrollY > 24); f(); window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f); }, []);
  return { scrolled: s };
}
export function FaqAccordion({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="space-y-3 max-w-3xl mx-auto">
      {items.map((it, i) => (
        <div key={i} className="rounded-inner border border-border-base bg-bg-card overflow-hidden hover:border-border-accent">
          <button onClick={() => setOpen(open === i ? null : i)} className="w-full flex items-center justify-between p-5 text-left" aria-expanded={open === i}>
            <span className="font-semibold pr-4">{it.q}</span>
            <motion.span animate={{ rotate: open === i ? 180 : 0 }}><ChevronDown className="w-5 h-5 text-accent" /></motion.span>
          </button>
          <AnimatePresence initial={false}>
            {open === i && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: EASE }}><p className="px-5 pb-6 text-text-secondary">{it.a}</p></motion.div>}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}
export function FloatingChat() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([{ role: "assistant", content: "Hey! 💪 I'm Warzy. Ask me about plans, timings, or training!" }]);
  const [input, setInput] = useState(""); const [loading, setLoading] = useState(false);
  async function send() {
    if (!input.trim()) return;
    const next = [...msgs, { role: "user", content: input }];
    setMsgs(next); setInput(""); setLoading(true);
    try {
      const r = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next }) });
      const d = await r.json();
      setMsgs((m: any) => [...m, { role: "assistant", content: d.reply ?? d.error ?? "…" }]);
    } finally { setLoading(false); }
  }
  return (
    <>
      <motion.button onClick={() => setOpen(!open)} aria-label="Chat with Warzy" className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-accent text-black shadow-glow flex items-center justify-center" whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
        <span className="absolute inset-0 rounded-full bg-accent/40 animate-pulseRing" aria-hidden /><MessageCircle className="w-6 h-6" />
      </motion.button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 24, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 24, scale: 0.95 }} className="fixed bottom-24 right-6 z-50 w-[340px] max-w-[calc(100vw-48px)] rounded-card border border-border-base bg-bg-card shadow-card overflow-hidden">
            <div className="p-4 border-b border-border-base flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-accent animate-pulse-dot" /><p className="text-sm font-semibold">Warzy · AI Assistant</p>
            </div>
            <div className="p-4 h-64 overflow-y-auto space-y-3 text-sm">
              {msgs.map((m: any, i: number) => (
                <div key={i} className={m.role === "user" ? "text-right" : ""}>
                  <span className={"inline-block px-3 py-2 rounded-2xl max-w-[85%] " + (m.role === "user" ? "bg-accent text-black" : "bg-bg-input text-text-secondary")}>{m.content}</span>
                </div>
              ))}
              {loading && <p className="text-text-muted text-xs animate-pulse">Warzy is typing…</p>}
            </div>
            <div className="p-3 border-t border-border-base flex gap-2">
              <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Ask about plans…" className="flex-1 bg-bg-input rounded-xl px-3 py-2 text-sm border border-border-base focus:border-accent outline-none" />
              <button onClick={send} className="bg-accent text-black px-3 rounded-xl text-sm font-bold">→</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
export function HeroGlow() {
  return <div className="absolute inset-0 pointer-events-none" aria-hidden><motion.div className="absolute top-1/4 left-1/4 w-[420px] h-[420px] rounded-full bg-accent/15 blur-[100px]" animate={{ scale: [1, 1.25, 1], opacity: [0.5, 0.9, 0.5] }} transition={{ duration: 6, repeat: Infinity }} /></div>;
}
export function HeroText({ children }: any) {
  return <motion.div initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.12 } } }}>{children}</motion.div>;
}
export function HeroItem({ children, className }: any) {
  return <motion.div variants={{ hidden: { opacity: 0, y: 28 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } } }} className={className}>{children}</motion.div>;
}
export function FloatingDashboard() {
  return (
    <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EASE, delay: 0.4 }} className="relative rounded-card border border-border-base glass p-6 shadow-card max-w-sm">
      <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 5, repeat: Infinity }}>
        <div className="flex items-center gap-2 mb-4"><span className="w-2.5 h-2.5 rounded-full bg-accent animate-pulse-dot" /><span className="text-xs uppercase tracking-widest text-text-muted">Payment received</span></div>
        <p className="text-4xl font-extrabold">₹86,400</p><p className="text-sm text-accent font-semibold mt-1">+18% this month ↑</p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          {[["Active members", "148"], ["Due payments", "12"]].map(([l, v]) => (
            <div key={l} className="rounded-inner bg-bg-input border border-border-base p-3"><p className="text-xs text-text-muted">{l}</p><p className="text-xl font-bold">{v}</p></div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
export function ScrollIndicator() {
  return <motion.div className="flex justify-center mt-16" animate={{ y: [0, 10, 0] }} transition={{ duration: 1.8, repeat: Infinity }}><ChevronDown className="w-6 h-6 text-accent" /></motion.div>;
}`,

// ── 3D ──
"src/components/landing/NeonDumbbell.tsx": `"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Environment, ContactShadows } from "@react-three/drei";
import { useRef } from "react";
import * as THREE from "three";
function Dumbbell() {
  const g = useRef<THREE.Group>(null);
  useFrame((s) => { if (g.current) { g.current.rotation.y = s.clock.elapsedTime * 0.4 + s.mouse.x * 0.5; g.current.rotation.x = s.mouse.y * 0.3; } });
  const mat = <meshStandardMaterial color="#C8F31D" emissive="#C8F31D" emissiveIntensity={1.4} metalness={0.7} roughness={0.25} />;
  return (
    <group ref={g}>
      <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.09, 0.09, 2.2, 32]} />{mat}</mesh>
      {[-0.85, -0.55, 0.55, 0.85].map((x, i) => (
        <mesh key={i} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.42, 0.42, 0.14, 48]} />{mat}</mesh>
      ))}
    </group>
  );
}
export default function NeonDumbbell3D() {
  return (
    <div className="h-[340px] md:h-[420px] w-full" aria-hidden>
      <Canvas camera={{ position: [0, 0, 4.5], fov: 45 }} dpr={[1, 2]}>
        <ambientLight intensity={0.3} /><pointLight position={[5, 5, 5]} intensity={1.5} color="#C8F31D" />
        <Float speed={2} rotationIntensity={0.4} floatIntensity={1.2}><Dumbbell /></Float>
        <ContactShadows position={[0, -1.6, 0]} opacity={0.4} blur={2.5} color="#C8F31D" />
        <Environment preset="city" />
      </Canvas>
    </div>
  );
}`,

// ── UI PREMIUM ──
"src/components/ui-premium/index.tsx": `"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { useNavShrink } from "@/components/landing/animations";
import { cn, formatINR, PLANS, type PlanKey } from "@/lib/utils";

export function PillBadge({ children }: any) {
  return <span className="inline-flex items-center gap-2 rounded-full border border-border-accent bg-accent/10 px-4 py-1.5 text-xs uppercase tracking-widest text-accent font-semibold"><span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse-dot" />{children}</span>;
}
export function GlowCard({ children, featured, className }: any) {
  return <motion.div whileHover={{ y: -6 }} className={cn("rounded-card border border-border-base bg-bg-card p-6 shadow-card hover:border-border-accent transition-colors", featured && "border-accent/60 shadow-card-featured", className)}>{children}</motion.div>;
}
export function PrimaryButton({ children, href, onClick, className, type }: any) {
  const cls = cn("inline-flex items-center justify-center gap-2 rounded-xl bg-accent text-black font-bold px-6 py-3.5 shadow-glow hover:bg-accent-hover transition-all hover:-translate-y-0.5 active:scale-[0.97]", className);
  return href ? <Link href={href} className={cls}>{children}</Link> : <button type={type ?? "button"} onClick={onClick} className={cls}>{children}</button>;
}
export function SecondaryButton({ children, href }: any) {
  return <Link href={href} className="inline-flex items-center rounded-xl border border-border-base text-white font-semibold px-6 py-3.5 hover:border-border-accent hover:text-accent transition-all">{children}</Link>;
}
export function FeatureCard({ icon, title, desc, highlight }: any) {
  return (
    <GlowCard featured={highlight}>
      <div className={cn("w-11 h-11 rounded-xl flex items-center justify-center mb-4", highlight ? "bg-accent text-black" : "bg-accent/10 text-accent")}>{icon}</div>
      <h3 className="text-lg font-bold mb-1.5">{title}</h3><p className="text-sm text-text-secondary">{desc}</p>
    </GlowCard>
  );
}
export function PricingCard({ planKey }: { planKey: PlanKey }) {
  const p = PLANS[planKey]; const f = !!p.tag;
  return (
    <GlowCard featured={f} className="relative flex flex-col h-full">
      {p.tag && <span className={cn("absolute -top-3 right-5 rounded-full px-3 py-1 text-xs font-bold uppercase", p.tag === "BEST VALUE" ? "bg-accent text-black" : "bg-black text-accent border border-accent")}>{p.tag}</span>}
      <p className="text-sm uppercase tracking-widest text-text-muted">{p.name}</p>
      <p className="mt-3 text-4xl font-extrabold">{formatINR(p.price)}</p>
      <p className="text-sm text-accent mt-1 font-semibold">≈ {formatINR(p.perMonth)}/month</p>
      <ul className="mt-5 space-y-2.5 text-sm text-text-secondary flex-1">
        {["Full gym access", "All 5 training zones", "Locker & showers", "Trainer on floor"].map((x) => <li key={x} className="flex items-center gap-2"><Check className="w-4 h-4 text-accent" />{x}</li>)}
      </ul>
      <PrimaryButton href={"/login?plan=" + planKey} className="mt-6 w-full">Join Now →</PrimaryButton>
    </GlowCard>
  );
}
export function SectionHeading({ badge, title, highlight, subtitle }: any) {
  return (
    <div className="text-center max-w-2xl mx-auto mb-14">
      <PillBadge>{badge}</PillBadge>
      <h2 className="mt-5 text-3xl md:text-5xl font-extrabold tracking-tight">{title} <span className="text-accent">{highlight}</span></h2>
      {subtitle && <p className="mt-4 text-text-secondary">{subtitle}</p>}
    </div>
  );
}
export function Navbar() {
  const { scrolled } = useNavShrink();
  return (
    <motion.header className={cn("fixed top-0 inset-x-0 z-50 transition-all duration-300", scrolled ? "glass py-3 border-b border-border-base" : "py-6")} initial={{ y: -60 }} animate={{ y: 0 }}>
      <nav className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Warzish home">
          {/* eslint-disable-next-line */ }
          <img src="/logo.png" alt="Warzish logo" className="w-9 h-9 rounded-lg object-cover" />
          <span className="font-extrabold text-lg">Warzish</span>
        </Link>
        <div className="hidden md:flex gap-8">
          {[["Pricing", "/#pricing"], ["The Club", "/#features"], ["Contact", "/#contact"], ["FAQ", "/#faq"]].map(([l, h]) => <Link key={h} href={h} className="text-sm text-text-secondary hover:text-accent">{l}</Link>)}
        </div>
        <Link href="/login" className="rounded-xl bg-accent text-black text-sm font-bold px-5 py-2.5 shadow-glow hover:bg-accent-hover">My Dashboard</Link>
      </nav>
    </motion.header>
  );
}`,

// ── COOKIE BANNER ──
"src/components/CookieBanner.tsx": `"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
export default function CookieBanner() {
  const [show, setShow] = useState(false);
  useEffect(() => { if (!document.cookie.includes("warzish_cookie_consent")) setTimeout(() => setShow(true), 1200); }, []);
  function choose(v: string) {
    document.cookie = "warzish_cookie_consent=" + v + "; path=/; max-age=" + 60*60*24*180;
    setShow(false);
    if (v === "all") console.log("[analytics] enabled");
  }
  return (
    <AnimatePresence>
      {show && (
        <motion.div initial={{ y: 120, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 120, opacity: 0 }} role="dialog" aria-label="Cookie consent" className="fixed bottom-4 left-4 right-4 md:right-auto md:max-w-md z-[70] rounded-card border border-border-base glass p-5 shadow-card">
          <p className="font-semibold text-sm">🍪 We use cookies</p>
          <p className="text-xs text-text-secondary mt-1.5">Essential cookies keep the site working. With your permission we also use analytics cookies. <Link href="/privacy" className="text-accent underline">Privacy Notice</Link></p>
          <div className="flex flex-wrap gap-2 mt-4">
            <button onClick={() => choose("all")} className="rounded-xl bg-accent text-black text-sm font-bold px-4 py-2.5">Accept all cookies</button>
            <button onClick={() => choose("rejected")} className="rounded-xl border border-border-base text-sm font-semibold px-4 py-2.5">Reject all cookies</button>
            <button onClick={() => choose("essential")} className="rounded-xl border border-border-base text-sm font-semibold px-4 py-2.5">Essential only</button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}`,

// ── LANDING PAGE ──
"src/app/page.tsx": `import Link from "next/link";
import { Navbar, PillBadge, PrimaryButton, SecondaryButton, GlowCard, FeatureCard, SectionHeading, PricingCard } from "@/components/ui-premium";
import { ScrollProgress, GlowBlobs, Reveal, StatCounter, PricingCardAnim, MusclePulse, FaqAccordion, FloatingChat, HeroGlow, HeroText, HeroItem, FloatingDashboard, ScrollIndicator } from "@/components/landing/animations";
import NeonDumbbell3D from "@/components/landing/NeonDumbbell";
import CookieBanner from "@/components/CookieBanner";
import { PLANS, ADDONS_PLACEHOLDER, NAP } from "@/lib/utils";
import { Dumbbell, HeartPulse, Bot, Users, Clock, Wind, MapPin, Phone } from "lucide-react";

const ADDONS = ADDONS_PLACEHOLDER;
export default function Landing() {
  return (
    <main className="bg-bg min-h-screen overflow-x-clip">
      <ScrollProgress /><CookieBanner /><FloatingChat /><Navbar />
      <section className="relative px-6 md:px-12 lg:px-24 py-24 pt-40">
        <HeroGlow /><GlowBlobs />
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <HeroText>
            <HeroItem><PillBadge>Mahalaxmi Nagar, Indore · Open 6 AM – 11:30 PM</PillBadge></HeroItem>
            <HeroItem className="mt-6"><h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-[1.05]">Built for people who <span className="text-accent">show up.</span></h1></HeroItem>
            <HeroItem className="mt-6"><p className="text-lg text-text-secondary">10,000 sq ft of serious training — strength, cardio, Zumba & CrossFit. Rated <b className="text-white">4.9 ★</b>. Plans from <b className="text-white">₹666/month</b>.</p></HeroItem>
            <HeroItem className="mt-8 flex flex-wrap gap-4"><PrimaryButton href="/login">Join Now →</PrimaryButton><SecondaryButton href="#features">Explore the club ↓</SecondaryButton></HeroItem>
            <HeroItem className="mt-12 grid grid-cols-3 gap-8 max-w-md"><StatCounter value={4.9} decimals={1} suffix="★" label="Member rating" /><StatCounter value={17.5} decimals={1} suffix="h" label="Open daily" /><StatCounter value={5} suffix="+" label="Training zones" /></HeroItem>
          </HeroText>
          <Reveal delay={0.2}><div className="relative"><NeonDumbbell3D /><div className="absolute bottom-0 right-0"><FloatingDashboard /></div></div></Reveal>
        </div>
        <ScrollIndicator />
      </section>

      <section id="features" className="px-6 md:px-12 lg:px-24 py-24 border-t border-border-base">
        <SectionHeading badge="THE CLUB" title="Everything a gym" highlight="needs" subtitle="Five training zones across 10,000 sq ft — AC halls, lockers, steam & shower." />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            { icon: <Dumbbell className="w-5 h-5" />, title: "Strength Zone", desc: "Plate-loaded machines, free weights, squat racks and benches." },
            { icon: <HeartPulse className="w-5 h-5" />, title: "Cardio Deck", desc: "Treadmills, cross-trainers and spin bikes." },
            { icon: <Bot className="w-5 h-5" />, title: "AI Fitness Assistant", desc: "Meet Warzy — plans, form, timings, 24×7.", highlight: true },
            { icon: <Users className="w-5 h-5" />, title: "Zumba & CrossFit", desc: "Daily group energy and functional circuits." },
            { icon: <Clock className="w-5 h-5" />, title: "17.5 Hours Daily", desc: "Open 6 AM–11:30 PM Mon–Sat." },
            { icon: <Wind className="w-5 h-5" />, title: "Steam, Shower & Lockers", desc: "Recover right after every session." },
          ].map((f) => <FeatureCard key={f.title} {...f} />)}
        </div>
      </section>

      <section id="pricing" className="px-6 md:px-12 lg:px-24 py-24 border-t border-border-base">
        <SectionHeading badge="MEMBERSHIP" title="Choose your" highlight="plan" subtitle="No hidden fees. Prices inclusive of all taxes." />
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-5 max-w-7xl mx-auto">
          {(Object.keys(PLANS) as any[]).map((k, i) => <PricingCardAnim key={k} index={i}><PricingCard planKey={k} /></PricingCardAnim>)}
        </div>
      </section>

      <section className="px-6 md:px-12 lg:px-24 py-24 border-t border-border-base">
        <SectionHeading badge="ADD-ONS" title="Level up your" highlight="membership" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {ADDONS.map((a: any) => <GlowCard key={a.name} className="text-center"><p className="font-bold">{a.name}</p><p className="text-accent font-semibold mt-2">{a.price}</p></GlowCard>)}
        </div>
      </section>

      <section className="px-6 md:px-12 lg:px-24 py-24 border-t border-border-base">
        <SectionHeading badge="TRAINING ZONES" title="Know your" highlight="machines" />
        <div className="grid lg:grid-cols-2 gap-10 max-w-5xl mx-auto items-center">
          <Reveal>
            <svg viewBox="0 0 200 300" className="w-72 mx-auto" role="img" aria-label="Muscle map">
              <circle cx="100" cy="40" r="22" fill="#171717" stroke="#2a2a2a" />
              <rect x="80" y="66" width="40" height="70" rx="14" fill="#171717" stroke="#2a2a2a" />
              <rect x="52" y="70" width="22" height="60" rx="10" fill="#171717" stroke="#2a2a2a" />
              <rect x="126" y="70" width="22" height="60" rx="10" fill="#171717" stroke="#2a2a2a" />
              <rect x="80" y="140" width="17" height="80" rx="8" fill="#171717" stroke="#2a2a2a" />
              <rect x="103" y="140" width="17" height="80" rx="8" fill="#171717" stroke="#2a2a2a" />
              <MusclePulse><circle cx="100" cy="85" r="10" fill="#C8F31D" /></MusclePulse>
              <MusclePulse><circle cx="63" cy="90" r="7" fill="#C8F31D" opacity="0.7" /></MusclePulse>
              <MusclePulse><circle cx="137" cy="90" r="7" fill="#C8F31D" opacity="0.7" /></MusclePulse>
            </svg>
          </Reveal>
          <div className="space-y-3">
            {[["Chest & Shoulders", "Plate-loaded press, pec-deck, shoulder press"], ["Back & Lats", "Lat pulldown, seated row, pull-up"], ["Arms", "Cable curls, triceps pushdown"], ["Legs & Core", "Leg press, hack squat, cables"]].map(([t, d], i) => (
              <Reveal key={t} delay={i * 0.08}><div className="flex gap-4 rounded-inner border border-border-base bg-bg-card p-4 hover:border-border-accent"><span className="text-accent font-extrabold">0{i + 1}</span><div><p className="font-semibold">{t}</p><p className="text-sm text-text-secondary">{d}</p></div></div></Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="contact" className="px-6 md:px-12 lg:px-24 py-24 border-t border-border-base">
        <SectionHeading badge="VISIT US" title="Come see the" highlight="floor" />
        <div className="grid md:grid-cols-3 gap-5 max-w-5xl mx-auto">
          <GlowCard><MapPin className="w-6 h-6 text-accent mb-3" /><p className="text-xs uppercase tracking-widest text-text-muted mb-2">Address</p><p className="text-sm text-text-secondary">{NAP.street},<br />{NAP.locality}, {NAP.region} {NAP.postalCode}</p><a href={NAP.maps} target="_blank" rel="noopener" className="inline-block mt-4 text-sm font-semibold text-accent underline">📍 Google Maps →</a></GlowCard>
          <GlowCard><Phone className="w-6 h-6 text-accent mb-3" /><p className="text-xs uppercase tracking-widest text-text-muted mb-2">Phone & WhatsApp</p><p className="text-sm text-text-secondary">{NAP.phoneDisplay}</p><div className="flex gap-2 mt-4"><a href={"tel:" + NAP.phone} className="flex-1 text-center rounded-xl bg-accent text-black text-sm font-bold px-3 py-2.5">📞 Call</a><a href={NAP.whatsapp} target="_blank" rel="noopener" className="flex-1 text-center rounded-xl border border-border-base text-sm font-semibold px-3 py-2.5">💬 WhatsApp</a></div></GlowCard>
          <GlowCard><Clock className="w-6 h-6 text-accent mb-3" /><p className="text-xs uppercase tracking-widest text-text-muted mb-2">Hours</p>{NAP.hours.map((h) => <p key={h.days} className="text-sm text-text-secondary"><b className="text-white">{h.days}:</b> {h.time}</p>)}</GlowCard>
        </div>
      </section>

      <section id="faq" className="px-6 md:px-12 lg:px-24 py-24 border-t border-border-base">
        <SectionHeading badge="FAQ" title="Questions," highlight="answered" />
        <FaqAccordion items={[
          { q: "Gym ki fees kitni hai?", a: "Monthly ₹1200, Quarterly ₹2499 (most popular), Half-Yearly ₹4499, Annual ₹7999 (best value ≈₹666/month), PT ₹4999/month." },
          { q: "Is this a good ladies gym paas mein?", a: "Yes — AC halls, secure lockers, ladies' changing area and Zumba classes." },
          { q: "A gym near me open at 5–6 am?", a: "We open 6:00 AM Mon–Sat, till 11:30 PM. Sunday 9 AM–1 PM." },
          { q: "Do you offer a free trial?", a: "Yes! Walk in or WhatsApp us to book a free trial session." },
          { q: "Where exactly are you located?", a: "896 R, Nariman Point Road, MR-4, Mahalaxmi Nagar, Indore 452010 — near Bank of Baroda ATM." },
        ]} />
      </section>

      <footer className="border-t border-border-base py-14 px-6 md:px-12">
        <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-10">
          <div><p className="font-extrabold mb-3">Warzish Fitness Club</p><p className="text-sm text-text-muted">Near Bank of Baroda ATM, Mahalaxmi Nagar, Indore.</p></div>
          <div><p className="text-xs uppercase tracking-widest text-text-muted mb-3">Quick links</p>{[["Pricing", "/#pricing"], ["FAQ", "/#faq"], ["Login", "/login"], ["Dashboard", "/dashboard"]].map(([l, h]) => <Link key={h} href={h} className="block text-sm text-text-secondary hover:text-accent mb-2">{l}</Link>)}</div>
          <div><p className="text-xs uppercase tracking-widest text-text-muted mb-3">Legal & privacy</p>{[["Privacy Notice", "/privacy"], ["Grievance", "/grievance"], ["Consent dashboard", "/account/privacy"]].map(([l, h]) => <Link key={h} href={h} className="block text-sm text-text-secondary hover:text-accent mb-2">{l}</Link>)}</div>
          <div><p className="text-xs uppercase tracking-widest text-text-muted mb-3">Grievance Officer (DPDP Rule 9)</p><p className="text-sm text-text-secondary">grievance@warzishfitnessclub.com<br />{NAP.phoneDisplay}<br />Response within 30 days</p></div>
        </div>
        <p className="max-w-7xl mx-auto mt-10 pt-6 border-t border-border-base text-xs text-text-muted">© 2026 Warzish Fitness Club, Indore · Rated 4.9 ★ · dpb.gov.in</p>
      </footer>
    </main>
  );
}`,

// fix: add ADDONS to utils via placeholder module
"src/lib/utils-addons.ts": `export const ADDONS_PLACEHOLDER = [
  { name: "Steam Bath", price: "₹299 / session" },
  { name: "Personal Training", price: "₹4,999 / month" },
  { name: "Diet Plan", price: "₹999 / month" },
  { name: "Locker Rental", price: "₹99 / month" },
];`,

// ── LOGIN ──
"src/app/login/page.tsx": `"use client";
import { useState, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import Link from "next/link";
import { PrimaryButton } from "@/components/ui-premium";

function Inner() {
  const [tab, setTab] = useState<"signin" | "signup">("signin");
  const [f, setF] = useState({ name: "", email: "", phone: "", password: "", marketing: false, agree: false });
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const params = useSearchParams();
  const input = "w-full bg-bg-input rounded-xl px-4 py-3 text-sm border border-border-base focus:border-accent outline-none";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (tab === "signup") {
      if (!f.agree) return toast.error("Please accept the Privacy Notice.");
      const r = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, plan: params.get("plan") }) });
      const d = await r.json();
      if (!r.ok) return toast.error(d.error);
      toast.success("Welcome to Warzish! 🎉");
    }
    setLoading(true);
    const res = await signIn("credentials", { email: f.email, password: f.password, redirect: false });
    setLoading(false);
    if (res?.error) return toast.error("Invalid email or password");
    const s = await fetch("/api/auth/session").then((r) => r.json());
    router.push(s?.user?.role === "ADMIN" ? "/admin" : "/dashboard"); router.refresh();
  }
  return (
    <main className="min-h-screen bg-bg flex items-center justify-center px-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/"><img src="/logo.png" alt="Warzish logo" className="w-16 h-16 rounded-2xl mx-auto object-cover shadow-glow" /></Link>
          <h1 className="mt-4 text-3xl font-extrabold">Warzish <span className="text-accent">Fitness Club</span></h1>
        </div>
        <div className="rounded-card border border-border-base bg-bg-card p-7 shadow-card">
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-bg-input p-1 mb-6">
            {(["signin", "signup"] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)} className={"rounded-lg py-2.5 text-sm font-semibold " + (tab === t ? "bg-accent text-black" : "text-text-secondary")}>{t === "signin" ? "Sign In" : "Create Account"}</button>
            ))}
          </div>
          <form onSubmit={submit} className="space-y-4">
            {tab === "signup" && (
              <>
                <input className={input} placeholder="Full name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required />
                <input className={input} placeholder="Phone (+91…)" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} required />
                <label className="flex items-start gap-3 text-xs text-text-secondary cursor-pointer">
                  <input type="checkbox" checked={f.agree} onChange={(e) => setF({ ...f, agree: e.target.checked })} className="mt-0.5 accent-[#C8F31D]" />
                  <span>I read the <Link href="/privacy" className="text-accent underline">Privacy Notice</Link> and consent to processing of my data. <b className="text-white">(Required)</b></span>
                </label>
                <label className="flex items-start gap-3 text-xs text-text-secondary cursor-pointer">
                  <input type="checkbox" checked={f.marketing} onChange={(e) => setF({ ...f, marketing: e.target.checked })} className="mt-0.5 accent-[#C8F31D]" />
                  <span>Send me offers on WhatsApp/SMS. <i>(Optional)</i></span>
                </label>
              </>
            )}
            <input type="email" className={input} placeholder="Email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required />
            <input type="password" className={input} placeholder="Password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required />
            <PrimaryButton type="submit" className="w-full">{loading ? "Please wait…" : tab === "signin" ? "Sign In →" : "Create Account →"}</PrimaryButton>
          </form>
          <button onClick={() => router.push("/")} className="w-full mt-4 text-sm text-text-muted hover:text-accent">Continue as guest →</button>
          <p className="text-xs text-text-muted text-center mt-2">Already have an account? Use <b className="text-white">Sign In</b>.</p>
          <div className="mt-6 rounded-xl bg-accent/5 border border-border-accent p-3.5 text-xs text-text-secondary">
            <p className="font-semibold text-accent mb-1">Demo credentials</p>
            <p>Admin: admin@warzishfitnessclub.com / admin123</p>
            <p>Member: demo@warzishfitnessclub.com / member123</p>
          </div>
        </div>
      </div>
    </main>
  );
}
export default function Page() { return <Suspense><Inner /></Suspense>; }`,

// ── API ROUTES ──
"src/app/api/auth/[...nextauth]/route.ts": `import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth";
const h = NextAuth(authOptions);
export { h as GET, h as POST };`,

"src/app/api/auth/register/route.ts": `import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { encryptPhone } from "@/lib/crypto";
import { checkRateLimit } from "@/lib/rate-limit";
import { rateLimitHeaders } from "@/lib/rate-limit-helpers";
import { safeError } from "@/lib/api-error";
import { z } from "zod";
const schema = z.object({ name: z.string().min(2).max(60), email: z.string().email(), phone: z.string().regex(/^\\+?\\d{10,13}$/), password: z.string().min(8).max(72), marketing: z.boolean(), agree: z.literal(true), plan: z.string().optional() }).strict();
export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for") ?? "x";
    const rl = checkRateLimit("/api/auth", ip);
    if (!rl.allowed) return NextResponse.json({ error: "Too many attempts." }, { status: 429, headers: rateLimitHeaders(rl) });
    const p = schema.safeParse(await req.json());
    if (!p.success) return NextResponse.json({ error: "Invalid details. Password must be 8+ chars." }, { status: 400 });
    const { email, password, name, phone, marketing } = p.data;
    if (await prisma.user.findUnique({ where: { email: email.toLowerCase() } }))
      return NextResponse.json({ error: "Account already exists." }, { status: 409 });
    const u = await prisma.user.create({ data: {
      email: email.toLowerCase(), name, phone: encryptPhone(phone), passwordHash: await bcrypt.hash(password, 12),
      consents: { create: [{ purpose: "ACCOUNT_PROCESSING", given: true, ipAddress: ip }, { purpose: "MARKETING", given: marketing, ipAddress: ip }] },
    } });
    return NextResponse.json({ ok: true, userId: u.id });
  } catch (e) { return safeError(e); }
}`,

"src/app/api/checkout/route.ts": `import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { requireRole } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { createOrder, verifySignature, RZP_KEY_ID } from "@/lib/razorpay";
import { PLANS, type PlanKey } from "@/lib/utils";
import { sendPurchaseThankYou } from "@/lib/notify";
import { decryptPhone } from "@/lib/crypto";
import { checkRateLimit } from "@/lib/rate-limit";
import { rateLimitHeaders } from "@/lib/rate-limit-helpers";
import { safeError } from "@/lib/api-error";
import { z } from "zod";
export async function POST(req: Request) {
  try {
    const session = await requireRole("MEMBER");
    const ip = req.headers.get("x-forwarded-for") ?? "u";
    const rl = checkRateLimit("/api/checkout", ip);
    if (!rl.allowed) return NextResponse.json({ error: "Too many attempts." }, { status: 429, headers: rateLimitHeaders(rl) });
    const body = await req.json();
    if (body.action === "create") {
      const { plan } = z.object({ plan: z.enum(Object.keys(PLANS) as [PlanKey, ...PlanKey[]]) }).strict().parse(body);
      const p = PLANS[plan];
      const order = await createOrder(p.price, "warzish_" + Date.now());
      return NextResponse.json({ orderId: order.id, amount: p.price * 100, keyId: RZP_KEY_ID, planName: p.name });
    }
    const { orderId, paymentId, signature, plan } = z.object({ orderId: z.string(), paymentId: z.string(), signature: z.string(), plan: z.string() }).strict().parse(body);
    if (!verifySignature(orderId, paymentId, signature))
      return NextResponse.json({ error: "Signature verification failed." }, { status: 400 });
    const p = PLANS[plan as PlanKey];
    const expiry = new Date(); expiry.setMonth(expiry.getMonth() + p.months);
    const member = await prisma.member.upsert({
      where: { userId: session.user.id },
      update: { plan: plan as any, status: "PAID", expiryDate: expiry, lastPaymentAt: new Date(), amountPaid: { increment: p.price } },
      create: { userId: session.user.id, plan: plan as any, status: "PAID", expiryDate: expiry, lastPaymentAt: new Date(), amountPaid: p.price },
    });
    await prisma.payment.create({ data: { memberId: member.id, amount: p.price, plan: plan as any, razorpayOrderId: orderId, razorpayPaymentId: paymentId, razorpaySignature: signature } });
    const u = await prisma.user.findUnique({ where: { id: session.user.id } });
    if (u) await sendPurchaseThankYou({ toPhone: decryptPhone(u.phone), memberName: u.name, planName: p.name, amount: p.price, expiryDate: expiry });
    return NextResponse.json({ ok: true, expiryDate: expiry });
  } catch (e) { return safeError(e); }
}`,

"src/app/api/chat/route.ts": `import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { chatWithWarzy } from "@/lib/openai";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { rateLimitHeaders } from "@/lib/rate-limit-helpers";
import { safeError } from "@/lib/api-error";
import { z } from "zod";
export async function POST(req: Request) {
  try {
    const rl = checkRateLimit("/api/chat", req.headers.get("x-forwarded-for") ?? "anon");
    if (!rl.allowed) return NextResponse.json({ error: "Slow down 😅" }, { status: 429, headers: rateLimitHeaders(rl) });
    const { messages } = z.object({ messages: z.array(z.object({ role: z.string(), content: z.string().max(2000) })).max(20) }).strict().parse(await req.json());
    const s = await getServerSession(authOptions);
    const reply = await chatWithWarzy(messages);
    await prisma.chatMessage.create({ data: { userId: s?.user?.id ?? null, role: "user", content: messages[messages.length - 1].content } });
    await prisma.chatMessage.create({ data: { userId: s?.user?.id ?? null, role: "assistant", content: reply } });
    return NextResponse.json({ reply });
  } catch (e) { return safeError(e); }
}`,

"src/app/api/me/route.ts": `import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { safeError } from "@/lib/api-error";
export async function GET() {
  try {
    const s = await getServerSession(authOptions);
    if (!s) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const u = await prisma.user.findUnique({ where: { id: s.user.id }, include: { member: { include: { payments: { orderBy: { createdAt: "desc" } } } } } });
    return NextResponse.json({ member: u?.member ?? null, payments: u?.member?.payments ?? [] });
  } catch (e) { return safeError(e); }
}`,

"src/app/api/grievance/route.ts": `import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { rateLimitHeaders } from "@/lib/rate-limit-helpers";
import { safeError } from "@/lib/api-error";
import { z } from "zod";
export async function POST(req: Request) {
  try {
    const rl = checkRateLimit("/api/grievance", req.headers.get("x-forwarded-for") ?? "x");
    if (!rl.allowed) return NextResponse.json({ error: "Try again later." }, { status: 429, headers: rateLimitHeaders(rl) });
    const { name, email, message } = z.object({ name: z.string().min(2), email: z.string().email(), message: z.string().min(10).max(4000) }).strict().parse(await req.json());
    const referenceNo = "GRV-" + Date.now().toString(36).toUpperCase();
    await prisma.grievance.create({ data: { referenceNo, name, email, message } });
    return NextResponse.json({ ok: true, referenceNo });
  } catch (e) { return safeError(e); }
}`,

"src/app/api/admin/analytics/route.ts": `import { NextResponse } from "next/server";
import { requireRole } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { safeError } from "@/lib/api-error";
export async function GET() {
  try {
    await requireRole("ADMIN");
    const [members, payments] = await Promise.all([
      prisma.member.findMany({ include: { user: { select: { name: true } } }, orderBy: { updatedAt: "desc" }, take: 100 }),
      prisma.payment.findMany({ orderBy: { createdAt: "asc" } }),
    ]);
    const months: Record<string, { revenue: number; payments: number }> = {};
    for (let i = 5; i >= 0; i--) { const d = new Date(); d.setMonth(d.getMonth() - i); months[d.toLocaleString("en-IN", { month: "short" })] = { revenue: 0, payments: 0 }; }
    payments.forEach((p) => { const k = new Date(p.createdAt).toLocaleString("en-IN", { month: "short" }); if (months[k]) { months[k].revenue += p.amount; months[k].payments++; } });
    return NextResponse.json({
      totalMembers: members.length, paidMembers: members.filter((m) => m.status === "PAID").length,
      dueMembers: members.filter((m) => m.status !== "PAID").length,
      totalRevenue: payments.reduce((s, p) => s + p.amount, 0),
      revenueByMonth: Object.entries(months).map(([month, v]) => ({ month, ...v })), members,
    });
  } catch (e) { return safeError(e); }
}`,

"src/app/api/privacy/data/route.ts": `import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { decryptPhone } from "@/lib/crypto";
import { safeError } from "@/lib/api-error";
import { z } from "zod";
export async function GET() {
  try {
    const s = await getServerSession(authOptions);
    if (!s) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const u = await prisma.user.findUnique({ where: { id: s.user.id }, include: { member: true, consents: true } });
    return NextResponse.json({
      profile: { name: u?.name, email: u?.email, phone: decryptPhone(u?.phone ?? ""), joined: u?.createdAt },
      marketingConsent: u?.consents.some((c) => c.purpose === "MARKETING" && c.given) ?? false,
      consents: u?.consents, member: u?.member,
    });
  } catch (e) { return safeError(e); }
}
export async function POST(req: Request) {
  try {
    const s = await getServerSession(authOptions);
    if (!s) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { action, name } = z.object({ action: z.enum(["withdraw-marketing", "download", "erase", "correct"]), name: z.string().optional() }).strict().parse(await req.json());
    if (action === "withdraw-marketing") {
      await prisma.consentRecord.create({ data: { userId: s.user.id, purpose: "MARKETING", given: false, ipAddress: "dashboard" } });
      return NextResponse.json({ ok: true, marketingConsent: false });
    }
    if (action === "correct" && name) {
      await prisma.user.update({ where: { id: s.user.id }, data: { name } });
      return NextResponse.json({ ok: true });
    }
    if (action === "erase") {
      await prisma.user.update({ where: { id: s.user.id }, data: { name: "Erased User", email: "erased_" + s.user.id + "@deleted.local", phone: "ERASED" } });
      await prisma.member.deleteMany({ where: { userId: s.user.id } });
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ ok: true });
  } catch (e) { return safeError(e); }
}`,

"src/app/api/cron/cleanup/route.ts": `import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { safeError } from "@/lib/api-error";
export async function GET(req: Request) {
  try {
    if (req.headers.get("authorization") !== "Bearer " + process.env.CRON_SECRET)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const chats = await prisma.chatMessage.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - 90 * 864e5) } } });
    return NextResponse.json({ ok: true, chatsDeleted: chats.count });
  } catch (e) { return safeError(e); }
}`,

// ── DASHBOARD ──
"src/app/dashboard/page.tsx": `"use client";
import { useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { PillBadge, GlowCard } from "@/components/ui-premium";
import { formatINR, PLANS } from "@/lib/utils";
import { toast } from "sonner";
declare module "next-auth" { interface Session { user: { id: string; role: "ADMIN" | "MEMBER" } } }
export default function Dashboard() {
  const { data: session } = useSession();
  const [member, setMember] = useState<any>(null);
  const [buying, setBuying] = useState(false);
  useEffect(() => { fetch("/api/me").then((r) => r.json()).then(setMember).catch(() => {}); }, []);
  async function buy(plan: string) {
    setBuying(true);
    try {
      const r = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "create", plan }) });
      const order = await r.json();
      if (!r.ok) return toast.error(order.error);
      const rzp = new (window as any).Razorpay({
        key: order.keyId, amount: order.amount, currency: "INR", name: "Warzish Fitness Club", description: order.planName + " membership", order_id: order.orderId, theme: { color: "#C8F31D" },
        handler: async (pay: any) => {
          const v = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "verify", orderId: pay.razorpay_order_id, paymentId: pay.razorpay_payment_id, signature: pay.razorpay_signature, plan }) });
          if (v.ok) { toast.success("🎉 Payment done! Thank-you message sent to your WhatsApp."); location.reload(); } else toast.error("Verification failed");
        },
      });
      rzp.open();
    } finally { setBuying(false); }
  }
  return (
    <main className="min-h-screen bg-bg px-6 md:px-12 py-24">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-center mb-10">
          <PillBadge>Member Dashboard</PillBadge>
          <div className="flex gap-3">
            <Link href="/account/privacy" className="text-sm text-text-secondary hover:text-accent">Privacy settings</Link>
            <button onClick={() => signOut({ callbackUrl: "/" })} className="text-sm text-red-400">Sign out</button>
          </div>
        </div>
        <h1 className="text-4xl font-extrabold mb-8">Welcome back, <span className="text-accent">{session?.user?.name?.split(" ")[0]}</span> 💪</h1>
        {member?.member ? (
          <div className="grid md:grid-cols-3 gap-5">
            <GlowCard featured><p className="text-xs uppercase tracking-widest text-text-muted">Current plan</p><p className="text-3xl font-extrabold mt-2">{member.member.plan}</p></GlowCard>
            <GlowCard><p className="text-xs uppercase tracking-widest text-text-muted">Valid till</p><p className="text-3xl font-extrabold mt-2">{new Date(member.member.expiryDate).toLocaleDateString("en-IN")}</p></GlowCard>
            <GlowCard><p className="text-xs uppercase tracking-widest text-text-muted">Total paid</p><p className="text-3xl font-extrabold mt-2 text-accent">{formatINR(member.member.amountPaid)}</p></GlowCard>
          </div>
        ) : (
          <GlowCard featured className="text-center max-w-md mx-auto">
            <p className="text-lg font-bold mb-1">No active membership</p>
            <p className="text-sm text-text-secondary mb-5">Buy a plan to activate your membership.</p>
            <div className="grid grid-cols-2 gap-2">
              {Object.keys(PLANS).map((k) => (
                <button key={k} disabled={buying} onClick={() => buy(k)} className="rounded-xl bg-accent text-black text-sm font-bold px-3 py-3 disabled:opacity-50">{PLANS[k as keyof typeof PLANS].name} — ₹{PLANS[k as keyof typeof PLANS].price}</button>
              ))}
            </div>
          </GlowCard>
        )}
        {member?.payments?.length > 0 && (
          <div className="mt-10">
            <h2 className="text-sm uppercase tracking-widest text-text-muted mb-4">Payment history</h2>
            <div className="rounded-card border border-border-base overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-bg-input"><tr>{["Date", "Plan", "Amount"].map((h) => <th key={h} className="text-left px-5 py-3 text-xs uppercase text-text-muted">{h}</th>)}</tr></thead>
                <tbody>{member.payments.map((p: any) => (
                  <tr key={p.id} className="border-t border-border-base"><td className="px-5 py-3">{new Date(p.createdAt).toLocaleDateString("en-IN")}</td><td className="px-5 py-3">{p.plan}</td><td className="px-5 py-3 text-accent font-semibold">{formatINR(p.amount)}</td></tr>
                ))}</tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}`,

// ── ADMIN PANEL ──
"src/app/admin/page.tsx": `"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { GlowCard, PillBadge } from "@/components/ui-premium";
import { formatINR } from "@/lib/utils";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line } from "recharts";
import { signOut } from "next-auth/react";
export default function AdminPanel() {
  const [data, setData] = useState<any>(null);
  useEffect(() => { fetch("/api/admin/analytics").then((r) => r.json()).then(setData); }, []);
  if (!data || data.error) return <main className="min-h-screen bg-bg flex items-center justify-center text-text-muted">{data?.error === "Forbidden" ? "Admins only." : "Loading panel…"}</main>;
  const kpis = [
    { label: "Total members", value: data.totalMembers, cls: "" },
    { label: "Paid", value: data.paidMembers, cls: "text-accent" },
    { label: "Due / unpaid", value: data.dueMembers, cls: "text-red-400" },
    { label: "Revenue (total)", value: formatINR(data.totalRevenue), cls: "text-accent" },
  ];
  return (
    <main className="min-h-screen bg-bg flex">
      <aside className="w-60 shrink-0 border-r border-border-base p-5 hidden md:block">
        <p className="font-extrabold mb-8">Warzish <span className="text-accent">Admin</span></p>
        {[["📊 Overview", "/admin"], ["📨 Grievances", "/admin/grievances"], ["🔐 Privacy", "/account/privacy"]].map(([l, h], i) => (
          <Link key={h} href={h} className={"block px-3 py-2.5 rounded-xl text-sm mb-1 " + (i === 0 ? "bg-accent/10 text-accent border-l-2 border-accent" : "text-text-secondary hover:text-white")}>{l}</Link>
        ))}
        <button onClick={() => signOut({ callbackUrl: "/" })} className="mt-8 text-sm text-red-400 px-3">Sign out</button>
      </aside>
      <div className="flex-1 p-6 md:p-10">
        <PillBadge>Admin Panel · Analytics & Automation</PillBadge>
        <h1 className="text-3xl font-extrabold mt-4 mb-8">Club Overview</h1>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
          {kpis.map((k) => <GlowCard key={k.label}><p className="text-xs uppercase tracking-widest text-text-muted">{k.label}</p><p className={"text-3xl font-extrabold mt-2 " + k.cls}>{k.value}</p></GlowCard>)}
        </div>
        <div className="grid lg:grid-cols-2 gap-6">
          <GlowCard><p className="text-sm font-semibold mb-4">Revenue — last 6 months</p>
            <ResponsiveContainer width="100%" height={240}><BarChart data={data.revenueByMonth}>
              <CartesianGrid stroke="rgba(255,255,255,0.05)" /><XAxis dataKey="month" stroke="#6B6B6B" /><YAxis stroke="#6B6B6B" />
              <Tooltip contentStyle={{ background: "#111", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12 }} />
              <Bar dataKey="revenue" fill="#C8F31D" radius={[6, 6, 0, 0]} />
            </BarChart></ResponsiveContainer></GlowCard>
          <GlowCard><p className="text-sm font-semibold mb-4">New payments trend</p>
            <ResponsiveContainer width="100%" height={240}><LineChart data={data.revenueByMonth}>
              <CartesianGrid stroke="rgba(255,255,255,0.05)" /><XAxis dataKey="month" stroke="#6B6B6B" /><YAxis stroke="#6B6B6B" />
              <Tooltip contentStyle={{ background: "#111", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12 }} />
              <Line type="monotone" dataKey="payments" stroke="#C8F31D" strokeWidth={2.5} />
            </LineChart></ResponsiveContainer></GlowCard>
        </div>
        <div className="mt-8 rounded-card border border-border-base overflow-hidden">
          <p className="text-sm font-semibold p-5 border-b border-border-base">Members (latest first)</p>
          <table className="w-full text-sm">
            <thead className="bg-bg-input"><tr>{["Member", "Plan", "Status", "Last payment", "Expiry"].map((h) => <th key={h} className="text-left px-5 py-3 text-xs uppercase text-text-muted">{h}</th>)}</tr></thead>
            <tbody>{data.members.map((m: any) => (
              <tr key={m.id} className="border-t border-border-base hover:bg-white/[0.03]">
                <td className="px-5 py-3 font-semibold">{m.user.name}</td><td className="px-5 py-3">{m.plan}</td>
                <td className="px-5 py-3"><span className={"rounded-full px-2.5 py-1 text-xs font-bold " + (m.status === "PAID" ? "bg-accent/15 text-accent" : m.status === "EXPIRED" ? "bg-yellow-400/10 text-yellow-400" : "bg-red-400/10 text-red-400")}>{m.status}</span></td>
                <td className="px-5 py-3 text-text-secondary">{m.lastPaymentAt ? new Date(m.lastPaymentAt).toLocaleDateString("en-IN") : "—"}</td>
                <td className="px-5 py-3 text-text-secondary">{new Date(m.expiryDate).toLocaleDateString("en-IN")}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
        <p className="text-xs text-text-muted mt-4">⚡ Automation: every verified purchase triggers an automatic thank-you WhatsApp/SMS to the member.</p>
      </div>
    </main>
  );
}`,

// ── DPDP PAGES ──
"src/app/privacy/page.tsx": `import { NAP } from "@/lib/utils";
export const metadata = { title: "Privacy Notice | Warzish Fitness Club" };
export default function Privacy() {
  const S = ({ t, children }: any) => <section className="mb-10"><h2 className="text-2xl font-bold mb-3 text-accent">{t}</h2>{children}</section>;
  return (
    <main className="min-h-screen bg-bg px-6 py-24 max-w-3xl mx-auto">
      <h1 className="text-4xl font-extrabold mb-2">Privacy Notice</h1>
      <p className="text-text-muted text-sm mb-10">Last updated: 19 December 2026 · DPDP Act, 2023 & DPDP Rules, 2025</p>
      <S t="What we collect"><ul className="list-disc pl-5 space-y-1.5 text-text-secondary"><li>Name, email, phone (encrypted at rest)</li><li>Password (hashed)</li><li>Payment records via Razorpay</li><li>Chatbot messages</li><li>IP address and device info</li></ul></S>
      <S t="Why we use it"><ul className="list-disc pl-5 space-y-1.5 text-text-secondary"><li>Account & membership management</li><li>Payments and receipts</li><li>Support chatbot</li><li>Security and (with consent) analytics</li></ul></S>
      <S t="How long we keep it"><ul className="list-disc pl-5 space-y-1.5 text-text-secondary"><li>Membership data → expiry + 1 year</li><li>Payment records → 7 years (tax law)</li><li>Chatbot logs → 90 days</li><li>Inactive accounts → deleted after 2 years with 48-hour notice</li></ul></S>
      <S t="Who we share it with"><p className="text-text-secondary">Razorpay, Twilio, OpenAI, Neon/Supabase & Vercel. We never sell your data.</p></S>
      <S t="Your rights"><ul className="list-disc pl-5 space-y-1.5 text-text-secondary"><li>View, correct, erase — via your <a className="text-accent underline" href="/account/privacy">Consent Dashboard</a></li><li>Withdraw marketing consent anytime</li><li>Download your data</li><li>Grievance at <a className="text-accent underline" href="/grievance">/grievance</a> or the <a className="text-accent underline" href="https://dpb.gov.in">Data Protection Board of India</a></li></ul></S>
      <S t="Grievance Officer (Rule 9)"><p className="text-text-secondary">Warzish Admin<br />grievance@warzishfitnessclub.com<br />{NAP.phoneDisplay}<br />Response within 30 days</p></S>
    </main>
  );
}`,

"src/app/grievance/page.tsx": `"use client";
import { useState } from "react";
import { PrimaryButton, PillBadge } from "@/components/ui-premium";
import { toast } from "sonner";
export default function Grievance() {
  const [f, setF] = useState({ name: "", email: "", message: "" });
  const [ref, setRef] = useState<string | null>(null);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = await fetch("/api/grievance", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
    const d = await r.json();
    if (r.ok) { setRef(d.referenceNo); toast.success("Submitted — acknowledgment sent."); } else toast.error(d.error);
  }
  return (
    <main className="min-h-screen bg-bg px-6 py-24 max-w-xl mx-auto">
      <PillBadge>DPDP Act · Rule 9</PillBadge>
      <h1 className="text-3xl font-extrabold mt-4 mb-8">Raise a Grievance</h1>
      {ref ? (
        <div className="rounded-card border border-accent bg-accent/5 p-6"><p className="font-bold text-accent text-lg">✅ Submitted</p><p className="text-sm text-text-secondary mt-2">Reference: <b className="text-white">{ref}</b></p></div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <input className="w-full bg-bg-input rounded-xl px-4 py-3 text-sm border border-border-base focus:border-accent outline-none" placeholder="Your name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required />
          <input className="w-full bg-bg-input rounded-xl px-4 py-3 text-sm border border-border-base focus:border-accent outline-none" placeholder="Email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required />
          <textarea className="w-full bg-bg-input rounded-xl px-4 py-3 text-sm border border-border-base focus:border-accent outline-none h-32" placeholder="Describe your grievance…" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} required />
          <PrimaryButton type="submit" className="w-full">Submit Grievance →</PrimaryButton>
        </form>
      )}
    </main>
  );
}`,

"src/app/account/privacy/page.tsx": `"use client";
import { useEffect, useState } from "react";
import { PrimaryButton, PillBadge, GlowCard } from "@/components/ui-premium";
import { toast } from "sonner";
export default function ConsentDashboard() {
  const [data, setData] = useState<any>(null);
  useEffect(() => { fetch("/api/privacy/data").then((r) => r.json()).then(setData); }, []);
  async function post(action: string, extra = {}) {
    const r = await fetch("/api/privacy/data", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, ...extra }) });
    const d = await r.json();
    if (!r.ok) return toast.error(d.error);
    toast.success(action === "withdraw-marketing" ? "Marketing consent withdrawn ✅" : action === "erase" ? "Erasure recorded." : "Done ✅");
    setData({ ...data, ...d });
  }
  return (
    <main className="min-h-screen bg-bg px-6 py-24 max-w-3xl mx-auto">
      <PillBadge>Your data, your control</PillBadge>
      <h1 className="text-3xl font-extrabold mt-4 mb-8">Consent & Privacy Dashboard</h1>
      <div className="grid md:grid-cols-2 gap-5">
        <GlowCard><p className="font-bold mb-2">📤 Your stored data</p><pre className="text-xs text-text-secondary whitespace-pre-wrap max-h-40 overflow-auto">{JSON.stringify(data?.profile ?? "Loading…", null, 2)}</pre><PrimaryButton onClick={() => post("download")} className="mt-4 w-full">Download my data</PrimaryButton></GlowCard>
        <GlowCard><p className="font-bold mb-2">🔔 Marketing consent</p><p className="text-sm text-text-secondary mb-4">Status: <b className={data?.marketingConsent ? "text-accent" : "text-white"}>{data?.marketingConsent ? "Given" : "Withdrawn / not given"}</b></p><PrimaryButton onClick={() => post("withdraw-marketing")} className="w-full">Withdraw marketing consent</PrimaryButton></GlowCard>
        <GlowCard><p className="font-bold mb-2">✏️ Correct my details</p><button onClick={() => { const n = prompt("New name:"); if (n) post("correct", { name: n }); }} className="text-sm text-accent underline">Edit name →</button></GlowCard>
        <GlowCard className="border-red-400/30"><p className="font-bold mb-2 text-red-400">🗑 Erase my account</p><p className="text-xs text-text-secondary mb-4">Membership ends. Payments retained 7 years for tax law.</p><button onClick={() => { if (confirm("Erase your account?")) post("erase"); }} className="w-full rounded-xl border border-red-400/50 text-red-400 font-bold px-6 py-3.5 hover:bg-red-400/10">Request erasure</button></GlowCard>
      </div>
    </main>
  );
}`,

// ── ADMIN GRIEVANCES ──
"src/app/admin/grievances/page.tsx": `"use client";
import { useEffect, useState } from "react";
import { getServerSession } from "next-auth";
import { PillBadge } from "@/components/ui-premium";
export default function Grievances() {
  const [items, setItems] = useState<any[]>([]);
  useEffect(() => { fetch("/api/admin/grievances").then((r) => r.json()).then((d) => setItems(d.grievances ?? [])); }, []);
  return (
    <main className="min-h-screen bg-bg px-6 py-24 max-w-4xl mx-auto">
      <PillBadge>Admin · Grievances</PillBadge>
      <h1 className="text-3xl font-extrabold mt-4 mb-8">Grievances</h1>
      {items.map((g) => (
        <div key={g.id} className="rounded-card border border-border-base bg-bg-card p-5 mb-3">
          <div className="flex justify-between"><p className="font-bold">{g.referenceNo} · {g.name}</p><span className="text-xs uppercase text-accent">{g.status}</span></div>
          <p className="text-sm text-text-secondary mt-2">{g.message}</p>
          <p className="text-xs text-text-muted mt-2">{g.email} · {new Date(g.createdAt).toLocaleString("en-IN")}</p>
        </div>
      ))}
    </main>
  );
}`,

"src/app/api/admin/grievances/route.ts": `import { NextResponse } from "next/server";
import { requireRole } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { safeError } from "@/lib/api-error";
export async function GET() {
  try { await requireRole("ADMIN"); return NextResponse.json({ grievances: await prisma.grievance.findMany({ orderBy: { createdAt: "desc" } }) }); }
  catch (e) { return safeError(e); }
}`,

// ── SEO ──
"src/app/sitemap.ts": `import type { MetadataRoute } from "next";
export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  return [ { url: base, priority: 1 }, { url: base + "/login", priority: 0.5 } ];
}`,
"src/app/robots.ts": `import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/admin/", "/dashboard/", "/account/", "/api/"] },
      { userAgent: ["OAI-SearchBot", "ChatGPT-User", "Claude-SearchBot", "PerplexityBot"], allow: "/" },
      { userAgent: ["GPTBot", "ClaudeBot", "Google-Extended"], disallow: "/" },
    ],
    sitemap: base + "/sitemap.xml",
  };
}`,
"public/llms.txt": `# Warzish Fitness Club
Premium gym in Mahalaxmi Nagar, Indore, MP 452010, India.
Phone: 074155 66680 | WhatsApp: wa.me/917415566680
Hours: Mon–Sat 6:00 AM–11:30 PM · Sun 9:00 AM–1:00 PM
Rating: 4.9★ (148 reviews) · 10,000 sq ft · AC · Lockers · Steam & shower
Plans: Monthly ₹1200 · Quarterly ₹2499 · Half-Yearly ₹4499 · Annual ₹7999 · PT ₹4999/mo
Zones: Strength, Cardio, Zumba, CrossFit, AI assistant "Warzy".`,

// ── MIDDLEWARE ──
"middleware.ts": `import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
export default withAuth(
  function middleware(req) {
    const res = NextResponse.next();
    res.headers.set("X-Content-Type-Options", "nosniff");
    res.headers.set("X-Frame-Options", "DENY");
    res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    res.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    return res;
  },
  { callbacks: { authorized: ({ req, token }) => {
    const p = req.nextUrl.pathname;
    if (p.startsWith("/admin")) return token?.role === "ADMIN";
    if (p.startsWith("/dashboard") || p.startsWith("/account")) return !!token;
    return true;
  } } }
);
export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|logo.png|llms.txt).*)"] };`,

"README.md": `# 🏋️ Warzish Fitness Club — Full-Stack Next.js 14 Site
Landing (neon dark theme + 3D + animations) · Member dashboard · Razorpay payments · Admin analytics · AI chatbot · DPDP Act 2023 compliance · Security hardening · SEO/GEO.

## Quick start
1. Fill in .env (copy from .env.example)
2. Put your logo at public/logo.png
3. npm install && npx prisma migrate dev && npm run db:seed
4. npm run dev

## Demo logins
- Admin: admin@warzishfitnessclub.com / admin123 → /admin
- Member: demo@warzishfitnessclub.com / member123 → /dashboard

## Automation
Every verified Razorpay purchase auto-sends a thank-you WhatsApp/SMS to the member (Twilio) and alerts the admin.`,
};

let count = 0;
for (const [path, content] of Object.entries(files)) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
  count++;
}
console.log(`\n✅ Created ${count} files — Warzish Fitness Club project ready!`);
console.log("Next steps:");
console.log("  1. Put your logo at public/logo.png");
console.log("  2. cp .env.example .env  (fill in real values)");
console.log("  3. npm install");
console.log("  4. npx prisma migrate dev --name init");
console.log("  5. npm run db:seed");
console.log("  6. npm run dev  →  http://localhost:3000\n");
