import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/landing/Navbar";
import { PricingSection } from "@/components/landing/PricingSection";
import { Footer } from "@/components/landing/Sections";
import { getPublicPlans } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function PricingPage() {
  const plans = await getPublicPlans();

  return (
    <main className="relative min-h-screen overflow-hidden bg-black">
      <Navbar />
      <div className="mx-auto max-w-7xl px-5 pt-28 sm:px-8">
        <Link
          href="/home"
          className="inline-flex items-center gap-1.5 text-sm text-white/50 transition hover:text-accent"
        >
          <ArrowLeft className="h-4 w-4" /> Back to home
        </Link>
      </div>
      <PricingSection plans={plans} />
      <Footer />
    </main>
  );
}
