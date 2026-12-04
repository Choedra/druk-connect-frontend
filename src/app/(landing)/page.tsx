import { CallToAction } from "@/src/features/landing-page/modern/CallToAction";
import { Categories } from "@/src/features/landing-page/modern/Categories";
import { FaqSection } from "@/src/features/landing-page/modern/FaqSection";
import { Hero } from "@/src/features/landing-page/modern/Hero";
import { HowItWorks } from "@/src/features/landing-page/modern/HowItWorks";
import { NearYou } from "@/src/features/landing-page/modern/NearYou";
import { Trust } from "@/src/features/landing-page/modern/Trust";

export default function Home() {
  return (
    <main id="main">
      <Hero />
      <NearYou />
      <Categories />
      <HowItWorks />
      <Trust />
      <CallToAction />
      <FaqSection />
    </main>
  );
}
