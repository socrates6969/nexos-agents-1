export interface AgentRoleDefinition {
  id: string;
  label: string;
  sectorAffinity: string[];
  defaultUseCase: string;
  recommendedPackIds: string[];
  recommendedMeshPrograms: string[];
}

export interface TrainingDataPack {
  id: string;
  name: string;
  domain: string;
  category: "Engineering" | "Security & QA" | "Design & Product" | "Business & Growth" | "Science & STEM" | "Creative & Media";
  sizeLabel: string;
  examplesCount: string;
  summary: string;
  publicApiName: string;
  publicApiId: string;
  roles: string[];
  sectors: string[];
  keywords: string[];
  sampleInvariants: string[];
}

export const COMPANY_SECTORS = [
  "AI & Developer Tools",
  "FinTech & Banking",
  "B2B SaaS & Enterprise",
  "Healthcare & Biotech",
  "E-Commerce & Retail",
  "Cybersecurity & Cloud Infra",
  "Gaming & Interactive Media",
  "Legal, Tax & Compliance",
  "Scientific R&D & Aerospace",
  "Marketing, Media & Agencies",
];

export const AGENT_ROLES: AgentRoleDefinition[] = [
  {
    id: "backend",
    label: "Backend Engineer",
    sectorAffinity: ["AI & Developer Tools", "B2B SaaS & Enterprise", "FinTech & Banking"],
    defaultUseCase: "API architecture, concurrency guards, distributed queues & database migrations",
    recommendedPackIds: ["pack_backend_systems", "pack_devops_sre", "pack_security_appsec"],
    recommendedMeshPrograms: ["src/causal_router.rs", "src/hebbian.rs", "ephemeral_harness.py"],
  },
  {
    id: "frontend",
    label: "Frontend Engineer",
    sectorAffinity: ["B2B SaaS & Enterprise", "E-Commerce & Retail", "AI & Developer Tools"],
    defaultUseCase: "React/Next.js UI architecture, state management, Core Web Vitals & accessibility",
    recommendedPackIds: ["pack_frontend_web", "pack_ui_ux_design", "pack_qa_testing"],
    recommendedMeshPrograms: ["src/autonomous_art_director.rs", "src/frontend/a11y_isomorphism.py", "src/creative_layout.rs"],
  },
  {
    id: "security",
    label: "Security & AppSec Auditor",
    sectorAffinity: ["Cybersecurity & Cloud Infra", "FinTech & Banking", "Legal, Tax & Compliance"],
    defaultUseCase: "Vulnerability scanning, auth/RBAC audits, zero-trust reviews & CVE remediation",
    recommendedPackIds: ["pack_security_appsec", "pack_backend_systems", "pack_legal_compliance"],
    recommendedMeshPrograms: ["src/neuro_symbolic_verifier.rs", "src/bin/static_analyzer.py", "src/bin/causal_debugger.py"],
  },
  {
    id: "qa",
    label: "QA & Verification Engineer",
    sectorAffinity: ["B2B SaaS & Enterprise", "AI & Developer Tools", "E-Commerce & Retail"],
    defaultUseCase: "Automated E2E test suites, regression hunting, invariant fuzzing & CI gating",
    recommendedPackIds: ["pack_qa_testing", "pack_frontend_web", "pack_backend_systems"],
    recommendedMeshPrograms: ["src/bin/lean_verifier.py", "src/spatial_entropy.rs", "src/frontend/reading_flow_auditor.py"],
  },
  {
    id: "uiux",
    label: "UI/UX & Graphic Designer",
    sectorAffinity: ["B2B SaaS & Enterprise", "E-Commerce & Retail", "Marketing, Media & Agencies"],
    defaultUseCase: "Design systems, color contrast harmony, conversion layouts & interactive prototyping",
    recommendedPackIds: ["pack_ui_ux_design", "pack_frontend_web", "pack_marketing_cro"],
    recommendedMeshPrograms: ["src/emotional_design.rs", "src/design/choice_architecture.py", "src/graphics/riemannian_color.py"],
  },
  {
    id: "business_analyst",
    label: "Business Analyst & Strategist",
    sectorAffinity: ["B2B SaaS & Enterprise", "FinTech & Banking", "E-Commerce & Retail"],
    defaultUseCase: "Pricing elasticity, cohort LTV/CAC modeling, competitive strategy & board memos",
    recommendedPackIds: ["pack_business_strategy", "pack_finance_quant", "pack_data_sql"],
    recommendedMeshPrograms: ["src/analytics/elastic_tam.py", "src/business/bandit_pricing.py", "src/strategy/counter_positioning.py"],
  },
  {
    id: "finance",
    label: "FinOps & Quantitative Analyst",
    sectorAffinity: ["FinTech & Banking", "B2B SaaS & Enterprise", "Legal, Tax & Compliance"],
    defaultUseCase: "ASC-606 revenue reconciliation, decimal ledger auditing, cash forecasting & risk",
    recommendedPackIds: ["pack_finance_quant", "pack_business_strategy", "pack_legal_compliance"],
    recommendedMeshPrograms: ["src/fin.rs", "src/analytics/working_capital_opt.py", "src/economics/screening_contracts.py"],
  },
  {
    id: "biologist",
    label: "Biologist & Life Sciences Researcher",
    sectorAffinity: ["Healthcare & Biotech", "Scientific R&D & Aerospace"],
    defaultUseCase: "Protein/gene literature synthesis, clinical trial analysis & biomolecular hypothesis generation",
    recommendedPackIds: ["pack_biology_biotech", "pack_science_stem", "pack_ai_ml_research"],
    recommendedMeshPrograms: ["evomesh_100_scientific_discoveries.py", "src/bin/science_orchestrator.py", "src/bio/"],
  },
  {
    id: "mathematician",
    label: "Mathematician & Formal Prover",
    sectorAffinity: ["Scientific R&D & Aerospace", "AI & Developer Tools", "FinTech & Banking"],
    defaultUseCase: "Symbolic proofs, Lean 4 verification, optimization algorithms & statistical rigor",
    recommendedPackIds: ["pack_math_formal", "pack_science_stem", "pack_ai_ml_research"],
    recommendedMeshPrograms: ["evomesh_lean4_smt_verifier.py", "src/bin/autonomous_math_researcher.py", "src/math_research/"],
  },
  {
    id: "marketing",
    label: "Growth & Marketing Operator",
    sectorAffinity: ["Marketing, Media & Agencies", "E-Commerce & Retail", "B2B SaaS & Enterprise"],
    defaultUseCase: "Landing page CRO, campaign copy, SEO/AEO attribution & conversion funnels",
    recommendedPackIds: ["pack_marketing_cro", "pack_email_outbound", "pack_content_creation"],
    recommendedMeshPrograms: ["src/design/prospect_theory_ux.py", "src/frontend/thompson_ui_bandit.py", "kan_contextual_bandit.py"],
  },
  {
    id: "email_ops",
    label: "Email, CRM & Customer Ops Agent",
    sectorAffinity: ["B2B SaaS & Enterprise", "E-Commerce & Retail", "Marketing, Media & Agencies"],
    defaultUseCase: "Inbox triage, personalized outbound sequences, support escalations & CRM hygiene",
    recommendedPackIds: ["pack_email_outbound", "pack_marketing_cro", "pack_business_strategy"],
    recommendedMeshPrograms: ["src/analytics/gtm_markov.py", "src/design/goal_gradient_ux.py", "cognitive_solver.py"],
  },
  {
    id: "game_dev",
    label: "Game Architect & Physics Engineer",
    sectorAffinity: ["Gaming & Interactive Media", "AI & Developer Tools"],
    defaultUseCase: "Procedural worlds, shader physics, NPC swarm AI, level balance & game loops",
    recommendedPackIds: ["pack_game_creation", "pack_ui_ux_design", "pack_backend_systems"],
    recommendedMeshPrograms: ["src/physics_animation.rs", "src/organic_geometry.rs", "src/video/navier_stokes_flow.py"],
  },
  {
    id: "content_creator",
    label: "Content & Video Creative Director",
    sectorAffinity: ["Marketing, Media & Agencies", "Gaming & Interactive Media", "E-Commerce & Retail"],
    defaultUseCase: "Video storyboards, product narratives, technical docs & omnichannel editorial assets",
    recommendedPackIds: ["pack_content_creation", "pack_marketing_cro", "pack_ui_ux_design"],
    recommendedMeshPrograms: ["src/video/lie_dynamics.py", "src/design/markov_flow.py", "src/graphics/tda_branding.py"],
  },
  {
    id: "devops",
    label: "DevOps & SRE Specialist",
    sectorAffinity: ["Cybersecurity & Cloud Infra", "AI & Developer Tools", "B2B SaaS & Enterprise"],
    defaultUseCase: "Kubernetes Helm charts, zero-downtime rollouts, incident triage & cost caps",
    recommendedPackIds: ["pack_devops_sre", "pack_security_appsec", "pack_backend_systems"],
    recommendedMeshPrograms: ["src/bin/ergodic_uptime.py", "src/bin/h11_cost.rs", "src/bin/homeostasis.py"],
  },
  {
    id: "legal",
    label: "Legal & Compliance Counsel",
    sectorAffinity: ["Legal, Tax & Compliance", "FinTech & Banking", "Healthcare & Biotech"],
    defaultUseCase: "Contract redlining, SOC 2 / HIPAA / GDPR audits, privacy disclosures & DPA review",
    recommendedPackIds: ["pack_legal_compliance", "pack_security_appsec", "pack_business_strategy"],
    recommendedMeshPrograms: ["src/business/regulatory_moat.py", "src/business/jurisdiction_sequencer.py", "evomesh_asi_alignment.py"],
  },
  {
    id: "data_ai",
    label: "AI / ML & Data Scientist",
    sectorAffinity: ["AI & Developer Tools", "Scientific R&D & Aerospace", "FinTech & Banking"],
    defaultUseCase: "Model routing, dataset curation, eval harnesses, SQL pipelines & neural architecture",
    recommendedPackIds: ["pack_ai_ml_research", "pack_data_sql", "pack_math_formal"],
    recommendedMeshPrograms: ["frontier_neural_network.py", "pytorch_neural_mesh_brain.py", "neural_mesh_ai_algorithms.py"],
  },
];

export const TRAINING_DATA_PACKS: TrainingDataPack[] = [
  {
    id: "pack_backend_systems",
    name: "Distributed Backend & Systems Core",
    domain: "Backend Engineering",
    category: "Engineering",
    sizeLabel: "420 MB · 185k patterns",
    examplesCount: "185,000 verified PRs & invariants",
    summary: "Idempotency keys, sorted lock ordering, PostgreSQL migrations, REST/GraphQL/gRPC & Rust/Go/Node/Python services.",
    publicApiName: "GitHub REST + Crates.io + PyPI",
    publicApiId: "github_packages",
    roles: ["backend", "devops", "qa", "game_dev"],
    sectors: ["AI & Developer Tools", "B2B SaaS & Enterprise", "FinTech & Banking", "Cybersecurity & Cloud Infra"],
    keywords: ["api", "backend", "server", "database", "sql", "queue", "concurrency", "rust", "python", "node", "stripe"],
    sampleInvariants: ["Enforce sorted lock ordering", "Require atomic idempotency keys on retries"],
  },
  {
    id: "pack_frontend_web",
    name: "Modern Frontend, React & Web Performance",
    domain: "Frontend Engineering",
    category: "Engineering",
    sizeLabel: "310 MB · 140k components",
    examplesCount: "140,000 React/Next.js/TS patterns",
    summary: "Next.js App Router, React 19 composition, Tailwind v3/v4, hydration safety, Core Web Vitals & WCAG AAA accessibility.",
    publicApiName: "MDN Web Docs + npm Registry",
    publicApiId: "web_design_standards",
    roles: ["frontend", "uiux", "qa"],
    sectors: ["B2B SaaS & Enterprise", "E-Commerce & Retail", "AI & Developer Tools"],
    keywords: ["frontend", "react", "next", "ui", "tailwind", "css", "website", "landing", "dashboard", "browser"],
    sampleInvariants: ["Zero SSR/hydration mismatch", "WCAG AAA >= 7:1 body contrast"],
  },
  {
    id: "pack_security_appsec",
    name: "AppSec, CVE Defense & Zero-Trust Harness",
    domain: "Cybersecurity",
    category: "Security & QA",
    sizeLabel: "390 MB · 220k advisories",
    examplesCount: "220,000 CVE & OWASP audit traces",
    summary: "OWASP Top 10, constant-time HMAC, RBAC enforcement, SQLi/XSS/SSRF guards, secret scanning & supply-chain CVE checks.",
    publicApiName: "OSV.dev + NVD CVE Live Feed",
    publicApiId: "osv_security",
    roles: ["security", "backend", "devops", "legal"],
    sectors: ["Cybersecurity & Cloud Infra", "FinTech & Banking", "Legal, Tax & Compliance", "Healthcare & Biotech"],
    keywords: ["security", "audit", "cve", "auth", "rbac", "oauth", "xss", "csrf", "pentest", "zero-trust"],
    sampleInvariants: ["Use crypto.timingSafeEqual on secret tokens", "Block prototype property lookup with Object.hasOwn"],
  },
  {
    id: "pack_qa_testing",
    name: "QA Automation, Fuzzing & Contract Verification",
    domain: "Quality Assurance",
    category: "Security & QA",
    sizeLabel: "240 MB · 95k test suites",
    examplesCount: "95,000 Playwright/Pytest/property tests",
    summary: "Playwright E2E flows, property-based fuzzing, API contract verification, visual regression checks & deterministic fixtures.",
    publicApiName: "GitHub Actions & Test Corpora",
    publicApiId: "github_packages",
    roles: ["qa", "frontend", "backend"],
    sectors: ["B2B SaaS & Enterprise", "AI & Developer Tools", "E-Commerce & Retail"],
    keywords: ["qa", "test", "playwright", "pytest", "bug", "regression", "e2e", "verify", "fuzz"],
    sampleInvariants: ["Assert HTTP status & schema on every API test", "Verify zero console errors across viewports"],
  },
  {
    id: "pack_ui_ux_design",
    name: "UI/UX Design Systems, Color Science & Motion",
    domain: "UI/UX & Graphics",
    category: "Design & Product",
    sizeLabel: "280 MB · 110k design systems",
    examplesCount: "110,000 APCA/OKLab & Figma specs",
    summary: "OKLab/APCA color harmony, Hick-Hyman navigation pruning, Gestalt negative space, spring kinematics & responsive typography.",
    publicApiName: "W3C APCA & MDN CSS Specs",
    publicApiId: "web_design_standards",
    roles: ["uiux", "frontend", "content_creator", "game_dev"],
    sectors: ["B2B SaaS & Enterprise", "E-Commerce & Retail", "Marketing, Media & Agencies", "Gaming & Interactive Media"],
    keywords: ["design", "ux", "ui", "color", "palette", "graphics", "typography", "minimalist", "figma", "animation"],
    sampleInvariants: ["Enforce >= 44x44px hitboxes", "Maintain 40%+ calm negative space ratio"],
  },
  {
    id: "pack_business_strategy",
    name: "Business Strategy, Pricing Elasticity & GTM",
    domain: "Business Analysis",
    category: "Business & Growth",
    sizeLabel: "210 MB · 85k case models",
    examplesCount: "85,000 SaaS P&L & pricing models",
    summary: "Mussa-Rosen tiering, Lomax-Pareto elasticity, LTV/CAC payback, competitive counter-positioning & board-ready analytics.",
    publicApiName: "World Bank + SEC EDGAR + FRED",
    publicApiId: "finance_macro",
    roles: ["business_analyst", "finance", "marketing", "email_ops"],
    sectors: ["B2B SaaS & Enterprise", "FinTech & Banking", "E-Commerce & Retail"],
    keywords: ["business", "pricing", "strategy", "roi", "arr", "mrr", "churn", "cohort", "market", "analyst"],
    sampleInvariants: ["Always separate gross margin from net retention", "Validate elasticity curves before price changes"],
  },
  {
    id: "pack_finance_quant",
    name: "FinOps, Quantitative Finance & ASC-606 Ledger",
    domain: "Finance & Quant",
    category: "Business & Growth",
    sizeLabel: "340 MB · 160k financial models",
    examplesCount: "160,000 ledger, FX & risk proofs",
    summary: "Decimal(ROUND_HALF_EVEN) accounting, ASC-606 revenue cutoff, FX hedging, risk-adjusted NPV/IRR & Stripe reconciliation.",
    publicApiName: "Frankfurter FX + CoinGecko + World Bank",
    publicApiId: "finance_macro",
    roles: ["finance", "business_analyst", "legal"],
    sectors: ["FinTech & Banking", "B2B SaaS & Enterprise", "Legal, Tax & Compliance"],
    keywords: ["finance", "billing", "stripe", "ledger", "accounting", "tax", "revenue", "quant", "trading", "fx"],
    sampleInvariants: ["Never use IEEE-754 float for currency", "Enforce double-entry ledger balance == 0"],
  },
  {
    id: "pack_biology_biotech",
    name: "Molecular Biology, Genomics & Clinical Trials",
    domain: "Biology & Biotech",
    category: "Science & STEM",
    sizeLabel: "620 MB · 310k curated abstracts",
    examplesCount: "310,000 UniProt, PubMed & ChEMBL records",
    summary: "Protein structure annotations, UniProt/AlphaFold domains, ChEMBL bioactivity, ClinVar pathogenicity & ClinicalTrials.gov design.",
    publicApiName: "UniProt + PubMed + ChEMBL + OpenAlex",
    publicApiId: "uniprot_bio",
    roles: ["biologist", "data_ai"],
    sectors: ["Healthcare & Biotech", "Scientific R&D & Aerospace"],
    keywords: ["biology", "protein", "gene", "clinical", "drug", "biotech", "dna", "cell", "medicine", "health"],
    sampleInvariants: ["Always cite accession IDs (UniProt/PMID/NCT)", "Flag unverified wet-lab claims explicitly"],
  },
  {
    id: "pack_math_formal",
    name: "Pure & Applied Mathematics + Lean 4 Proofs",
    domain: "Mathematics & Formal Methods",
    category: "Science & STEM",
    sizeLabel: "480 MB · 215k theorems",
    examplesCount: "215,000 Lean 4, SMT & competition proofs",
    summary: "Symbolic algebra, Lean 4 theorem proving, convex optimization, game theory, stochastic calculus & statistical verification.",
    publicApiName: "OpenAlex + arXiv Math API",
    publicApiId: "openalex_science",
    roles: ["mathematician", "data_ai", "finance"],
    sectors: ["Scientific R&D & Aerospace", "AI & Developer Tools", "FinTech & Banking"],
    keywords: ["math", "theorem", "proof", "lean", "calculus", "optimization", "statistics", "matrix", "game theory"],
    sampleInvariants: ["Verify dimensional consistency & edge bounds", "Check numerical conditioning before inversion"],
  },
  {
    id: "pack_science_stem",
    name: "Cross-Disciplinary STEM, Physics & Engineering",
    domain: "Science & STEM",
    category: "Science & STEM",
    sizeLabel: "540 MB · 260k papers",
    examplesCount: "260,000 arXiv & OpenAlex STEM works",
    summary: "Physics simulation, chemistry, materials science, electrical & aerospace engineering, literature review & experimental design.",
    publicApiName: "OpenAlex + arXiv + Wikidata",
    publicApiId: "openalex_science",
    roles: ["biologist", "mathematician", "data_ai", "game_dev"],
    sectors: ["Scientific R&D & Aerospace", "Healthcare & Biotech", "AI & Developer Tools"],
    keywords: ["science", "stem", "physics", "chemistry", "aerospace", "research", "paper", "simulation", "lab"],
    sampleInvariants: ["Track SI units throughout derivations", "Separate empirical observations from hypotheses"],
  },
  {
    id: "pack_email_outbound",
    name: "Email Operations, Deliverability & CRM Triage",
    domain: "Email & Customer Ops",
    category: "Business & Growth",
    sizeLabel: "160 MB · 120k sequences",
    examplesCount: "120,000 high-reply B2B threads",
    summary: "Intent classification, personalized cold/warm sequences, support ticket routing, SLA drafting & anti-spam compliance.",
    publicApiName: "Hacker News & Public SaaS Benchmarks",
    publicApiId: "world_knowledge",
    roles: ["email_ops", "marketing", "business_analyst"],
    sectors: ["B2B SaaS & Enterprise", "E-Commerce & Retail", "Marketing, Media & Agencies"],
    keywords: ["email", "inbox", "crm", "support", "ticket", "outreach", "sales", "reply", "customer"],
    sampleInvariants: ["Require human approval before bulk outbound sends", "Strip PII before external logging"],
  },
  {
    id: "pack_marketing_cro",
    name: "Conversion Rate Optimization, SEO & Growth",
    domain: "Marketing & CRO",
    category: "Business & Growth",
    sizeLabel: "195 MB · 90k A/B experiments",
    examplesCount: "90,000 verified CRO & copy experiments",
    summary: "Prospect-theory CTA framing, headline hierarchy, landing page funnels, SEO/AEO schema, attribution & ad-spend ROI.",
    publicApiName: "Wikipedia + Hacker News + Trends Signals",
    publicApiId: "world_knowledge",
    roles: ["marketing", "uiux", "content_creator", "email_ops"],
    sectors: ["Marketing, Media & Agencies", "E-Commerce & Retail", "B2B SaaS & Enterprise"],
    keywords: ["marketing", "cro", "conversion", "seo", "growth", "funnel", "ads", "landing", "copy", "brand"],
    sampleInvariants: ["Anchor ROI claims to verifiable metrics", "Limit primary hero CTAs to <= 2 choices"],
  },
  {
    id: "pack_game_creation",
    name: "Game Engine, Shaders, Physics & Procedural Worlds",
    domain: "Game Creation",
    category: "Creative & Media",
    sizeLabel: "410 MB · 130k game systems",
    examplesCount: "130,000 Unity/Unreal/WebGPU/ECS scripts",
    summary: "ECS architecture, WGSL/GLSL shaders, curl-noise fluids, pathfinding, economy balancing, procedural dungeons & NPC AI.",
    publicApiName: "GitHub GameDev + WebGPU Specs",
    publicApiId: "github_packages",
    roles: ["game_dev", "uiux", "frontend", "backend"],
    sectors: ["Gaming & Interactive Media", "AI & Developer Tools"],
    keywords: ["game", "unity", "unreal", "godot", "shader", "physics", "3d", "npc", "webgl", "webgpu", "canvas"],
    sampleInvariants: ["Keep frame-step deterministic under fixed dt", "Avoid per-frame heap allocations in render loops"],
  },
  {
    id: "pack_content_creation",
    name: "Video Scripts, Editorial Design & Brand Storytelling",
    domain: "Content Creation",
    category: "Creative & Media",
    sizeLabel: "175 MB · 95k creative briefs",
    examplesCount: "95,000 keynotes, docs & video scripts",
    summary: "Product launch films, motion storyboards, voiceover pacing, executive writing, technical documentation & social repurposing.",
    publicApiName: "Wikipedia Knowledge + Media Specs",
    publicApiId: "world_knowledge",
    roles: ["content_creator", "marketing", "uiux"],
    sectors: ["Marketing, Media & Agencies", "E-Commerce & Retail", "Gaming & Interactive Media", "B2B SaaS & Enterprise"],
    keywords: ["content", "video", "script", "blog", "docs", "voice", "story", "creative", "social", "media"],
    sampleInvariants: ["Keep marketing copy concise & scannable", "Route deep technical detail to structured docs"],
  },
  {
    id: "pack_devops_sre",
    name: "Cloud Infra, Kubernetes, Terraform & SRE Runbooks",
    domain: "DevOps & SRE",
    category: "Engineering",
    sizeLabel: "290 MB · 115k runbooks",
    examplesCount: "115,000 K8s, Docker & incident playbooks",
    summary: "Helm/Terraform modules, canary rollouts, Prometheus alerts, autoscaling policies, zero-downtime DB cutovers & cost caps.",
    publicApiName: "GitHub Infra + OSV Container Advisories",
    publicApiId: "osv_security",
    roles: ["devops", "backend", "security"],
    sectors: ["Cybersecurity & Cloud Infra", "AI & Developer Tools", "B2B SaaS & Enterprise", "FinTech & Banking"],
    keywords: ["devops", "sre", "kubernetes", "docker", "terraform", "cloud", "vercel", "aws", "gcp", "deploy", "incident"],
    sampleInvariants: ["Gate destructive infra mutations behind approval", "Include rollback plan for every deployment"],
  },
  {
    id: "pack_legal_compliance",
    name: "SaaS Legal, GDPR/CCPA, SOC 2 & HIPAA Governance",
    domain: "Legal & Compliance",
    category: "Security & QA",
    sizeLabel: "220 MB · 75k regulatory clauses",
    examplesCount: "75,000 DPA, Terms & audit frameworks",
    summary: "Data storage disclosures, AI training consent clauses, GDPR/CCPA data subject rights, SOC 2 Type II, HIPAA BAA & ZDR policies.",
    publicApiName: "Public Regulatory & Standards Feed",
    publicApiId: "world_knowledge",
    roles: ["legal", "security", "finance"],
    sectors: ["Legal, Tax & Compliance", "Healthcare & Biotech", "FinTech & Banking", "B2B SaaS & Enterprise"],
    keywords: ["legal", "gdpr", "privacy", "terms", "compliance", "hipaa", "soc2", "contract", "policy", "dpa"],
    sampleInvariants: ["Flag outputs as informational — require counsel review", "Enforce tenant isolation & opt-out disclosures"],
  },
  {
    id: "pack_data_sql",
    name: "Data Engineering, BigQuery/Postgres SQL & Pipelines",
    domain: "Data Engineering",
    category: "Engineering",
    sizeLabel: "330 MB · 150k ETL pipelines",
    examplesCount: "150,000 SQL, dbt & Spark transformations",
    summary: "Warehouse schema design, dbt/Dataform models, query optimization, anomaly checks, cohort metrics & streaming ingestion.",
    publicApiName: "World Bank + Open Datasets + PyPI",
    publicApiId: "finance_macro",
    roles: ["data_ai", "business_analyst", "backend", "finance"],
    sectors: ["B2B SaaS & Enterprise", "FinTech & Banking", "E-Commerce & Retail", "AI & Developer Tools"],
    keywords: ["data", "sql", "etl", "dbt", "bigquery", "analytics", "pipeline", "warehouse", "spark", "metrics"],
    sampleInvariants: ["Enforce idempotent partitioned loads", "Guard against broad DELETE/DROP without WHERE"],
  },
  {
    id: "pack_ai_ml_research",
    name: "Neural Mesh Algorithms, LLM Routing & Eval Harnesses",
    domain: "AI & ML Engineering",
    category: "Science & STEM",
    sizeLabel: "510 MB · 240k ML recipes",
    examplesCount: "240,000 KAN, Hopfield, EWC & agent evals",
    summary: "KAN contextual bandits, Hebbian/Hebbwise routing, Modern Hopfield memory, EWC continual learning, MCP protocol & eval design.",
    publicApiName: "Hugging Face Hub + OpenAlex + arXiv",
    publicApiId: "hf_ai_models",
    roles: ["data_ai", "mathematician", "backend", "biologist"],
    sectors: ["AI & Developer Tools", "Scientific R&D & Aerospace", "B2B SaaS & Enterprise"],
    keywords: ["ai", "ml", "llm", "agent", "swarm", "hive", "neural", "mesh", "routing", "mcp", "pytorch", "training"],
    sampleInvariants: ["Measure accuracy + token cost jointly on Pareto front", "Protect prior skills via EWC during online updates"],
  },
];

export interface RecommendationInput {
  companySector: string;
  agentName: string;
  roles: string[];
  useCase: string;
  existingAgentNames: string[];
  existingAgentTools: string[];
}

export interface RecommendedPackResult {
  pack: TrainingDataPack;
  score: number;
  reasons: string[];
}

/**
 * Neural Mesh Multi-Signal Harness Recommender:
 * Scores all 18 domain training packs using company sector, agent name, assigned specialist roles,
 * use-case keywords, and complementarity with already-deployed workspace agents.
 */
export function recommendTrainingPacks(input: RecommendationInput): RecommendedPackResult[] {
  const haystack = `${input.agentName} ${input.useCase} ${input.roles.join(" ")} ${input.companySector}`.toLowerCase();
  const existingHaystack = `${input.existingAgentNames.join(" ")} ${input.existingAgentTools.join(" ")}`.toLowerCase();

  const scored: RecommendedPackResult[] = TRAINING_DATA_PACKS.map((pack) => {
    let score = 0;
    const reasons: string[] = [];

    // 1. Direct role match (strongest signal)
    const matchedRoles = input.roles.filter((r) => pack.roles.includes(r));
    if (matchedRoles.length > 0) {
      score += 42 + matchedRoles.length * 10;
      reasons.push(`Matches assigned role (${matchedRoles.join(", ")})`);
    }

    // 2. Company sector match
    if (input.companySector && pack.sectors.includes(input.companySector)) {
      score += 24;
      reasons.push(`Tailored for ${input.companySector}`);
    }

    // 3. Name + use-case semantic keyword overlap
    const kwHits = pack.keywords.filter((kw) => haystack.includes(kw));
    if (kwHits.length > 0) {
      score += Math.min(34, kwHits.length * 9);
      reasons.push(`Matches prompt & name signals (${kwHits.slice(0, 3).join(", ")})`);
    }

    // 4. Synergy / gap coverage with existing workspace agents
    if (existingHaystack.trim().length > 0) {
      const existingHits = pack.keywords.filter((kw) => existingHaystack.includes(kw));
      if (existingHits.length > 0 && matchedRoles.length > 0) {
        score += 10;
        reasons.push("Shares engram vocabulary with your existing workspace agents");
      } else if (existingHits.length === 0 && pack.id === "pack_security_appsec" && input.roles.some((r) => ["backend", "devops", "frontend"].includes(r))) {
        score += 12;
        reasons.push("Recommended safety layer missing from your current agent fleet");
      }
    }

    if (reasons.length === 0) {
      reasons.push(`General ${pack.category.toLowerCase()} capability pack`);
    }

    return { pack, score, reasons };
  });

  return scored.sort((a, b) => b.score - a.score);
}
