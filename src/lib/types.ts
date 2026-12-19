export type PublicPlan = {
  id: string;
  slug: string;
  name: string;
  price: number;
  durationDays: number;
  type: string;
  typeLabel: string;
  tagline: string;
  description: string;
  features: string[];
  active: boolean;
  sortOrder: number;
};
