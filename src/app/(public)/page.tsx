import { CategorySection } from "@/src/features/landing-page/ui/CategorySection";
import { CtaSection } from "@/src/features/landing-page/ui/CtaSection";
import { Faq } from "@/src/features/landing-page/ui/Faq";
import { Hero } from "@/src/features/landing-page/ui/Hero";
import { HowItWorks } from "@/src/features/landing-page/ui/HowItWorks";
import { RecentListings } from "@/src/features/landing-page/ui/RecentListings";
import { TrustBand } from "@/src/features/landing-page/ui/TrustBand";

export default function Home() {
  return (
    <main id="main" className="bg-white font-landing text-ink">
      <Hero />
      {/* Phones see listings straight after the search; wider screens show the trust band first. */}
      <div className="flex flex-col">
        <RecentListings />
        <div className="sm:-order-1">
          <TrustBand />
        </div>
      </div>
      <CategorySection />
      <HowItWorks />
      <CtaSection />
      <Faq />
    </main>
  );
}
