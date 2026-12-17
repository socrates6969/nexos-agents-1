import React from "react";
import { HeroArtCarousel } from "@/components/HeroArtCarousel";
import { ProductVideoSection } from "@/components/ProductVideoSection";
import { UserScaleSection } from "@/components/UserScaleSection";
import { LifecycleWheelSection } from "@/components/LifecycleWheelSection";
import { FrameworkCardsSection } from "@/components/FrameworkCardsSection";
import { FrontierSavingsExplorer } from "@/components/FrontierSavingsExplorer";
import { CustomerCarouselSection } from "@/components/CustomerCarouselSection";
import { TrustedCompaniesStrip } from "@/components/TrustedCompaniesStrip";

export default function HomePage() {
  return (
    <div>
      {/* 1. Full-Bleed Cycling Art Hero — Preserving Einstein, Newton & Pioneers */}
      <HeroArtCarousel />

      {/* 2. Interactive 1080p Product Explainer Film (How Nexos Works in 25s) */}
      <ProductVideoSection />

      {/* 3. Global User Scale & Community Adoption Proof */}
      <UserScaleSection />

      {/* 4. Scroll-Driven Synchronized 6-Stage Orbital Lifecycle Wheel */}
      <LifecycleWheelSection />

      {/* 5. Swarms, Quadratic Hive-Minds & Open-Source Frameworks */}
      <FrameworkCardsSection />

      {/* 6. Frontier Model Savings, Live ROI Counter & Dynamic Router */}
      <FrontierSavingsExplorer />

      {/* 7. Production Proof Metrics & Customer Stories Carousel */}
      <CustomerCarouselSection />

      {/* 8. Trusted by AI Teams Marquee */}
      <TrustedCompaniesStrip />
    </div>
  );
}
