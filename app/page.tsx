import React from "react";
import { HeroArtCarousel } from "@/components/HeroArtCarousel";
import { LifecycleWheelSection } from "@/components/LifecycleWheelSection";
import { FrameworkCardsSection } from "@/components/FrameworkCardsSection";
import { FrontierSavingsExplorer } from "@/components/FrontierSavingsExplorer";
import { CustomerCarouselSection } from "@/components/CustomerCarouselSection";

export default function HomePage() {
  return (
    <div>
      {/* ====================================================================
          SECTION 1: FULL-BLEED MONOCHROME GREY CYCLING ART HERO (STRICTLY TOP SECTION)
          Einstein on Rocket · Newton Drone Apple · Elon/Sam/Dario Aerospace
          + Dual-Track Floating Enterprise Customer Logo Marquee Underneath
         ==================================================================== */}
      <HeroArtCarousel />

      {/* ====================================================================
          SECTION 2: STICKY GSAP SCROLL-DRIVEN ROTATING LIFECYCLE WHEEL
          Build -> Test -> Deploy -> Monitor -> Iterate -> Govern
         ==================================================================== */}
      <LifecycleWheelSection />

      {/* ====================================================================
          SECTION 3: SWARMS, HIVE-MINDS & OPEN SOURCE FRAMEWORKS (#f2faff)
          Large Legible Interactive Architecture Graphics
         ==================================================================== */}
      <FrameworkCardsSection />

      {/* ====================================================================
          SECTION 4: FRONTIER MODEL SAVINGS & DYNAMIC LLM ROUTING (#030710)
          Gemini 4 (Hydrogen, Neon, Carbon) & Claude 5.5 (Sonnet, Opus)
         ==================================================================== */}
      <FrontierSavingsExplorer />

      {/* ====================================================================
          SECTION 5: CUSTOMER STORIES SWIPER + SCRUBBED TIMELINE + STATS (#f2faff)
         ==================================================================== */}
      <CustomerCarouselSection />
    </div>
  );
}
