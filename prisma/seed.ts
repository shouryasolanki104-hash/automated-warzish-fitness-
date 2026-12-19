import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { PLANS } from "../src/lib/plans";

const prisma = new PrismaClient();

// Deterministic pseudo-random generator so the seeded charts look the same every run.
let seedState = 20261217;
function rand() {
  seedState = (seedState * 1664525 + 1013904223) % 4294967296;
  return seedState / 4294967296;
}
function randInt(min: number, max: number) {
  return Math.floor(rand() * (max - min + 1)) + min;
}
function pick<T>(arr: T[]): T {
  return arr[randInt(0, arr.length - 1)];
}

function addDays(date: Date, days: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function dateInMonth(monthOffset: number, day: number) {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth() + monthOffset, Math.min(day, 28), 11, 30, 0);
  if (d > now && monthOffset === 0) {
    // never create future payments/expenses in the current month
    return new Date(now.getTime() - randInt(1, 6) * 24 * 60 * 60 * 1000);
  }
  return d;
}

const FAKE_MEMBERS = [
  { name: "Aarav Sharma", plan: "annual", offset: -7 },
  { name: "Priya Verma", plan: "quarterly", offset: -7 },
  { name: "Rohan Patel", plan: "monthly", offset: -7 },
  { name: "Sneha Joshi", plan: "half-yearly", offset: -6 },
  { name: "Kabir Singh", plan: "monthly", offset: -6 },
  { name: "Ananya Gupta", plan: "quarterly", offset: -6 },
  { name: "Vivaan Mehta", plan: "annual", offset: -5 },
  { name: "Diya Nair", plan: "monthly", offset: -5 },
  { name: "Arjun Yadav", plan: "day-pass", offset: -5 },
  { name: "Isha Dubey", plan: "half-yearly", offset: -4 },
  { name: "Reyansh Tiwari", plan: "monthly", offset: -4 },
  { name: "Meera Choudhary", plan: "quarterly", offset: -4 },
  { name: "Advik Rathore", plan: "annual", offset: -3 },
  { name: "Kiara Solanki", plan: "monthly", offset: -3 },
  { name: "Shaurya Pawar", plan: "quarterly", offset: -3 },
  { name: "Navya Agarwal", plan: "monthly", offset: -2 },
  { name: "Dhruv Malviya", plan: "half-yearly", offset: -2 },
  { name: "Tara Shukla", plan: "quarterly", offset: -1 },
  { name: "Yash Deshmukh", plan: "monthly", offset: -1 },
  { name: "Zoya Khan", plan: "monthly", offset: 0 },
];

const METHODS = ["razorpay", "razorpay", "razorpay", "upi", "card", "cash"];
const PHONE_PREFIX = "+9198";

async function main() {
  console.log("Seeding Warzish Gym database...");

  // Clean slate (safe for a seed script on a dev database)
  await prisma.notification.deleteMany();
  await prisma.message.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.member.deleteMany();
  await prisma.expense.deleteMany();
  await prisma.plan.deleteMany();
  await prisma.user.deleteMany();

  // ---- Plans (real Warzish Fitness Club prices) ----
  const planBySlug = new Map<string, { id: string; price: number; durationDays: number; name: string }>();
  for (const p of PLANS) {
    const created = await prisma.plan.create({
      data: {
        slug: p.slug,
        name: p.name,
        price: p.price,
        durationDays: p.durationDays,
        type: p.type,
        tagline: p.tagline,
        description: p.description,
        features: JSON.stringify(p.features),
        sortOrder: p.sortOrder,
        active: true,
      },
    });
    planBySlug.set(p.slug, created);
  }
  console.log(`  ${PLANS.length} plans created`);

  const adminHash = await bcrypt.hash("Admin@123", 10);
  await prisma.user.create({
    data: {
      name: "Warzish Admin",
      email: "admin@warzishgym.in",
      phone: "+919876500001",
      passwordHash: adminHash,
      role: "ADMIN",
    },
  });

  const memberHash = await bcrypt.hash("Member@123", 10);
  const now = new Date();

  // ---- Demo member (Shourya) with an active Annual membership ----
  const demoPlan = planBySlug.get("annual")!;
  const demoJoin = dateInMonth(-2, 10);
  const demoUser = await prisma.user.create({
    data: {
      name: "Shourya Solanki",
      email: "member@warzishgym.in",
      phone: "+919876500002",
      passwordHash: memberHash,
      role: "MEMBER",
    },
  });
  const demoMember = await prisma.member.create({
    data: {
      userId: demoUser.id,
      planId: demoPlan.id,
      joinDate: demoJoin,
      expiryDate: addDays(demoJoin, demoPlan.durationDays),
      status: "ACTIVE",
      createdAt: demoJoin,
    },
  });
  await prisma.payment.create({
    data: {
      memberId: demoMember.id,
      amount: demoPlan.price,
      status: "SUCCESS",
      method: "razorpay",
      reference: "seed_demo_payment",
      createdAt: demoJoin,
    },
  });

  // ---- 20 fake members ----
  const pendingIndexes = new Set([5, 11, 16]); // members whose payment is still PENDING
  const members: { id: string; planSlug: string; status: string; joinDate: Date }[] = [];

  for (let i = 0; i < FAKE_MEMBERS.length; i++) {
    const fm = FAKE_MEMBERS[i];
    const plan = planBySlug.get(fm.plan)!;
    const joinDate = dateInMonth(fm.offset, randInt(1, 24));
    const expiryDate = addDays(joinDate, plan.durationDays);
    const isPending = pendingIndexes.has(i);

    let status: string;
    if (isPending) status = "PENDING";
    else if (expiryDate < now) status = "EXPIRED";
    else status = "ACTIVE";

    const email = fm.name.toLowerCase().replace(/\s+/g, ".") + "@example.com";
    const phone = PHONE_PREFIX + String(10000000 + i * 137).slice(0, 8);

    const user = await prisma.user.create({
      data: {
        name: fm.name,
        email,
        phone,
        passwordHash: memberHash,
        role: "MEMBER",
        createdAt: joinDate,
      },
    });

    const member = await prisma.member.create({
      data: {
        userId: user.id,
        planId: plan.id,
        joinDate,
        expiryDate,
        status,
        createdAt: joinDate,
      },
    });

    await prisma.payment.create({
      data: {
        memberId: member.id,
        amount: plan.price,
        status: isPending ? "PENDING" : "SUCCESS",
        method: isPending ? "cash" : pick(METHODS),
        reference: isPending ? null : `seed_${i + 1}`,
        createdAt: joinDate,
      },
    });

    // Renewals: active members pay again in later months (drives the revenue chart)
    if (!isPending && status === "ACTIVE") {
      const monthsSinceJoin = -fm.offset;
      for (let m = 1; m <= monthsSinceJoin; m++) {
        const offset = fm.offset + m;
        if (offset > 0) break;
        if (rand() < 0.62 || (offset === 0 && rand() < 0.5)) {
          const payDate = dateInMonth(offset, randInt(2, 26));
          if (payDate > joinDate) {
            await prisma.payment.create({
              data: {
                memberId: member.id,
                amount: plan.price,
                status: "SUCCESS",
                method: pick(METHODS),
                reference: `seed_renewal_${i + 1}_${m}`,
                createdAt: payDate,
              },
            });
          }
        }
      }
    }

    members.push({ id: member.id, planSlug: fm.plan, status, joinDate });
  }
  console.log(`  ${FAKE_MEMBERS.length + 1} members created`);

  // ---- Expenses (last 8 months) ----
  const extraByOffset: Record<number, { title: string; amount: number; category: string; day: number }[]> = {
    [-7]: [],
    [-6]: [{ title: "Treadmill belt replacement", amount: 12000, category: "Equipment", day: 14 }],
    [-5]: [{ title: "Instagram ads", amount: 3500, category: "Marketing", day: 9 }],
    [-4]: [{ title: "AC servicing", amount: 2800, category: "Maintenance", day: 18 }],
    [-3]: [{ title: "New dumbbell set", amount: 9000, category: "Equipment", day: 11 }],
    [-2]: [{ title: "Plumbing repair", amount: 2600, category: "Maintenance", day: 20 }],
    [-1]: [{ title: "Flex banner printing", amount: 2200, category: "Marketing", day: 6 }],
    [0]: [{ title: "Water purifier filter", amount: 1800, category: "Maintenance", day: 4 }],
  };

  for (let offset = -7; offset <= 0; offset++) {
    const rows: { title: string; amount: number; category: string; date: Date }[] = [
      { title: "Gym rent", amount: 18000, category: "Rent", date: dateInMonth(offset, 1) },
      { title: "Staff salaries", amount: 22000, category: "Salaries", date: dateInMonth(offset, 28) },
      { title: "Electricity and water", amount: randInt(3200, 5200), category: "Utilities", date: dateInMonth(offset, 7) },
      ...(extraByOffset[offset] ?? []).map((e) => ({
        title: e.title,
        amount: e.amount,
        category: e.category,
        date: dateInMonth(offset, e.day),
      })),
    ];
    for (const r of rows) {
      await prisma.expense.create({
        data: { title: r.title, amount: r.amount, category: r.category, date: r.date, createdAt: r.date },
      });
    }
  }
  console.log("  expenses created");

  console.log("\nSeed complete.");
  console.log("  Admin  : admin@warzishgym.in  / Admin@123");
  console.log("  Member : member@warzishgym.in / Member@123");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
