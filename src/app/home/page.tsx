import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { Features, ContactSection, FaqSection, Footer } from "@/components/landing/Sections";
import { PricingSection } from "@/components/landing/PricingSection";
import { MuscleMap } from "@/components/landing/MuscleMap";
import { getPublicPlans } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const plans = await getPublicPlans();

  return (
    <main className="relative min-h-screen overflow-hidden bg-black">
      <Navbar />
      <Hero />
      <Features />
      <PricingSection plans={plans} />
      <MuscleMap />
      <ContactSection />
      <FaqSection />
      <Footer />
    </main>
  );
}
