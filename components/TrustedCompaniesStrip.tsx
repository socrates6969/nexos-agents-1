"use client";

import React from "react";

const ENTERPRISE_LOGOS = [
  "ServiceNow",
  "Workday",
  "NVIDIA",
  "Cisco",
  "Bridgewater",
  "Coinbase",
  "Rippling",
  "Harvey",
  "Autodesk",
  "Expedia",
  "Toyota",
  "Klarna",
  "Nubank",
  "Vanta",
  "Clay",
  "Datadog",
];

export function TrustedCompaniesStrip() {
  return (
    <section
      aria-label="Trusted by AI teams"
      className="relative z-10 bg-[#030710] border-t border-white/10 py-10 overflow-hidden"
    >
      <div className="max-w-[1360px] mx-auto px-6 flex flex-col md:flex-row md:items-center gap-5 md:gap-10">
        <div className="shrink-0 font-display text-[12px] font-medium uppercase tracking-[0.22em] text-[#cce9ff]/50">
          Trusted by AI teams
        </div>
        <div className="relative flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
          <div className="flex shrink-0 items-center gap-10 pr-10 animate-marquee-left">
            {[...ENTERPRISE_LOGOS, ...ENTERPRISE_LOGOS].map((logo, idx) => (
              <div
                key={`logo-${idx}`}
                className="flex items-center gap-10 whitespace-nowrap font-display text-[16px] font-medium tracking-tight text-white/55 hover:text-white transition-colors"
              >
                <span>{logo}</span>
                <span className="w-1 h-1 rounded-full bg-[#7fc8ff]/40" aria-hidden="true" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
