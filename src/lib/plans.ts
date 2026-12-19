/** Shared plan metadata used by the seed script and fallback UI. */

export type SeedPlan = {
  slug: string;
  name: string;
  price: number;
  durationDays: number;
  type: "DAY_PASS" | "MONTHLY" | "QUARTERLY" | "HALF_YEARLY" | "ANNUAL" | "ADDON";
  tagline: string;
  description: string;
  features: string[];
  sortOrder: number;
};

export const PLANS: SeedPlan[] = [
  {
    slug: "day-pass",
    name: "Day Pass",
    price: 200,
    durationDays: 1,
    type: "DAY_PASS",
    tagline: "One visit, full floor access",
    description: "Try the gym for a day. Perfect for drop-ins and travellers.",
    features: ["Gym floor and cardio", "One visit", "Pay at the counter or online"],
    sortOrder: 1,
  },
  {
    slug: "monthly",
    name: "Monthly",
    price: 2400,
    durationDays: 30,
    type: "MONTHLY",
    tagline: "₹2,400 / month",
    description: "Flexible month-to-month membership with Zumba area access.",
    features: ["Gym floor and cardio", "Zumba area", "Valid 30 days"],
    sortOrder: 2,
  },
  {
    slug: "quarterly",
    name: "Quarterly",
    price: 6300,
    durationDays: 90,
    type: "QUARTERLY",
    tagline: "₹2,100 / month · save ~12%",
    description: "Three months of training, one body assessment included.",
    features: ["Gym floor and cardio", "Zumba area", "1 body assessment", "Valid 90 days"],
    sortOrder: 3,
  },
  {
    slug: "half-yearly",
    name: "Half-Yearly",
    price: 11900,
    durationDays: 180,
    type: "HALF_YEARLY",
    tagline: "₹1,983 / month · save ~17%",
    description: "Six months, one body assessment and one freeze week.",
    features: ["Gym floor and cardio", "Zumba area", "1 body assessment", "1 freeze week", "Valid 180 days"],
    sortOrder: 4,
  },
  {
    slug: "annual",
    name: "Annual",
    price: 21000,
    durationDays: 365,
    type: "ANNUAL",
    tagline: "₹1,750 / month · save ~27%",
    description: "Best value. Twelve months with two freeze weeks and priority booking.",
    features: [
      "Gym floor and cardio",
      "Zumba area",
      "1 body assessment",
      "2 freeze weeks",
      "Priority batch booking",
      "Valid 365 days",
    ],
    sortOrder: 5,
  },
  {
    slug: "zumba-addon",
    name: "Zumba & Group Classes",
    price: 1500,
    durationDays: 30,
    type: "ADDON",
    tagline: "₹1,500 / month add-on",
    description: "Add-on for members: unlimited Zumba and group classes.",
    features: ["Zumba area", "Group classes", "Valid 30 days"],
    sortOrder: 6,
  },
  {
    slug: "duo",
    name: "Duo Plan",
    price: 4200,
    durationDays: 30,
    type: "ADDON",
    tagline: "₹4,200 / month for two",
    description: "Train together. One month of membership for two people.",
    features: ["Gym floor and cardio for 2", "Zumba area", "Valid 30 days"],
    sortOrder: 7,
  },
  {
    slug: "student",
    name: "Student Plan",
    price: 1999,
    durationDays: 30,
    type: "ADDON",
    tagline: "₹1,999 / month",
    description: "Discounted monthly plan for students with a valid ID.",
    features: ["Gym floor and cardio", "Zumba area", "Student ID required", "Valid 30 days"],
    sortOrder: 8,
  },
  {
    slug: "personal-coaching",
    name: "Personal Coaching",
    price: 0,
    durationDays: 30,
    type: "ADDON",
    tagline: "Price on request",
    description: "One-on-one guidance toward your own goal. Ask the front desk.",
    features: ["One-on-one sessions", "Custom plan", "Price on request"],
    sortOrder: 9,
  },
];

export const PLAN_TYPE_LABELS: Record<string, string> = {
  DAY_PASS: "Day Pass",
  MONTHLY: "Monthly",
  QUARTERLY: "Quarterly",
  HALF_YEARLY: "Half-Yearly",
  ANNUAL: "Annual",
  ADDON: "Add-on",
};
