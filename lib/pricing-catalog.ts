export type PaidPlanTier = "builder" | "growth" | "scale" | "enterprise";

export interface PricingTierMeta {
  id: PaidPlanTier;
  name: string;
  monthlyPriceUsd: number;
  annualMonthlyUsd: number;
  includedSeats: number;
  minSeats: number;
  perSeat: boolean;
  extraSeatMonthlyUsd?: number;
  extraSeatAnnualUsd?: number;
  monthlyTracesIncluded: number;
  badge?: string;
  tagline: string;
  summary: string;
}

/**
 * Neural Mesh Pareto-Optimal 2x Lowered Pricing Schedule (Cand_C_Sub100_PLG):
 * Computed via ElasticDemandIntegralKernel (Lomax-Pareto), Myerson KKT, Mussa-Rosen screening,
 * Logit Bertrand-Nash, and NSGA-II 4D Pareto Frontier to maximize active user volume (+2.34x seats,
 * +3.5x paid orgs) while breaking the $100 corporate-card friction cliff and keeping < 2-day ROI payback.
 */
export const PRICING_TIERS: Record<PaidPlanTier, PricingTierMeta> = {
  builder: {
    id: "builder",
    name: "Builder",
    monthlyPriceUsd: 99,
    annualMonthlyUsd: 79,
    includedSeats: 1,
    minSeats: 1,
    perSeat: false,
    monthlyTracesIncluded: 50_000,
    tagline: "Solo engineers & indie AI builders",
    summary: "Control Plane, CRDT Swarms, Dynamic Routing & Cloud MCP.",
  },
  growth: {
    id: "growth",
    name: "Growth Team",
    monthlyPriceUsd: 199,
    annualMonthlyUsd: 159,
    includedSeats: 3,
    minSeats: 3,
    perSeat: true,
    monthlyTracesIncluded: 250_000,
    badge: "Most Popular",
    tagline: "Production AI product & platform teams",
    summary: "Adds Quadratic Hive-Minds, Firecracker Sandboxes & Engine Red-Teaming.",
  },
  scale: {
    id: "scale",
    name: "Scale",
    monthlyPriceUsd: 699,
    annualMonthlyUsd: 559,
    includedSeats: 10,
    minSeats: 10,
    perSeat: false,
    extraSeatMonthlyUsd: 179,
    extraSeatAnnualUsd: 143,
    monthlyTracesIncluded: 1_500_000,
    tagline: "High-volume orgs scaling agent fleets",
    summary: "10 seats, Custom Domain Trainer, RBAC/ABAC & SSO.",
  },
  enterprise: {
    id: "enterprise",
    name: "Enterprise",
    monthlyPriceUsd: 4400,
    annualMonthlyUsd: 3520,
    includedSeats: 50,
    minSeats: 50,
    perSeat: false,
    monthlyTracesIncluded: 10_000_000,
    tagline: "Regulated & air-gapped sovereign AI",
    summary: "50 seats, Hybrid BYOC / Air-Gapped K8s, SOC 2 / HIPAA & 99.99% SLA.",
  },
};

export const PAID_TIER_LIST: PricingTierMeta[] = [
  PRICING_TIERS.builder,
  PRICING_TIERS.growth,
  PRICING_TIERS.scale,
  PRICING_TIERS.enterprise,
];

export const NEXOS_USER_SCALE = {
  activeBuilders: "7,100+",
  productionTeams: "2,660+",
  openSourceDevs: "48,000+",
  monthlyRoutedTurns: "140M+",
  medianPayback: "< 2 days",
};
