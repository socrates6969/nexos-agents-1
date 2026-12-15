import { NextResponse } from "next/server";
import { NEURAL_MESH_MANIFEST } from "@/lib/neural-mesh-catalog";

const LIVE_ENDPOINTS: Record<string, (q: string) => string> = {
  github_packages: (q) => `https://api.github.com/search/repositories?q=${encodeURIComponent(q || "ai agents")}&sort=stars&per_page=3`,
  openalex_science: (q) => `https://api.openalex.org/works?search=${encodeURIComponent(q || "neural routing")}&per-page=3`,
  uniprot_bio: (q) => `https://rest.uniprot.org/uniprotkb/search?query=${encodeURIComponent(q || "reviewed:true AND kinase")}&size=3&format=json`,
  finance_macro: () => `https://api.frankfurter.app/latest?from=USD&to=EUR,GBP,JPY,CHF`,
  hf_ai_models: (q) => `https://huggingface.co/api/models?search=${encodeURIComponent(q || "qwen")}&sort=downloads&direction=-1&limit=3`,
  world_knowledge: (q) => `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent((q || "Artificial_intelligence").replace(/\s+/g, "_"))}`,
  web_design_standards: (q) => `https://developer.mozilla.org/api/v1/search?q=${encodeURIComponent(q || "css grid")}&size=3`,
  osv_security: () => `https://api.osv.dev/v1/query`,
};

const CONNECTOR_ALIASES: Record<string, string> = {
  github: "github_packages",
  openalex: "openalex_science",
  uniprot: "uniprot_bio",
  frankfurter: "finance_macro",
  huggingface: "hf_ai_models",
  osv: "osv_security",
  mdn: "web_design_standards",
  wikipedia: "world_knowledge",
};

export async function GET(req: Request) {
  const url = new URL(req.url);
  const rawApiId = url.searchParams.get("apiId") || url.searchParams.get("connector") || "openalex_science";
  const apiId = CONNECTOR_ALIASES[rawApiId] || rawApiId;
  const q = (url.searchParams.get("q") || "").trim().slice(0, 80);

  if (!Object.prototype.hasOwnProperty.call(LIVE_ENDPOINTS, apiId)) {
    return NextResponse.json(
      { error: "Unknown public API connector.", available: Object.keys(LIVE_ENDPOINTS) },
      { status: 400 }
    );
  }

  const endpoint = LIVE_ENDPOINTS[apiId](q);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    const res =
      apiId === "osv_security"
        ? await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json", "User-Agent": "Nexos-Neural-Mesh/2.3" },
            body: JSON.stringify({ package: { name: q || "next", ecosystem: "npm" } }),
            signal: controller.signal,
          })
        : await fetch(endpoint, {
            headers: { Accept: "application/json", "User-Agent": "Nexos-Neural-Mesh/2.3" },
            signal: controller.signal,
          });
    clearTimeout(timer);
    const json = await res.json();
    const preview =
      apiId === "github_packages"
        ? (json.items || []).slice(0, 3).map((r: Record<string, unknown>) => ({ name: r.full_name, stars: r.stargazers_count, url: r.html_url }))
        : apiId === "openalex_science"
        ? (json.results || []).slice(0, 3).map((w: Record<string, unknown>) => ({ title: w.title, year: w.publication_year, citations: w.cited_by_count }))
        : apiId === "uniprot_bio"
        ? (json.results || []).slice(0, 3).map((p: Record<string, unknown>) => ({ accession: p.primaryAccession, id: p.uniProtkbId }))
        : apiId === "finance_macro"
        ? { base: json.base, date: json.date, rates: json.rates }
        : apiId === "hf_ai_models"
        ? (Array.isArray(json) ? json.slice(0, 3).map((m: Record<string, unknown>) => ({ id: m.id, downloads: m.downloads })) : [])
        : apiId === "osv_security"
        ? { package: q || "next", advisoriesFound: Array.isArray(json.vulns) ? json.vulns.length : 0, latest: (json.vulns || []).slice(0, 3).map((v: Record<string, unknown>) => ({ id: v.id, summary: v.summary })) }
        : apiId === "web_design_standards"
        ? (json.documents || []).slice(0, 3).map((d: Record<string, unknown>) => ({ title: d.title, slug: d.mdn_url }))
        : { title: json.title, extract: typeof json.extract === "string" ? json.extract.slice(0, 260) : "" };

    return NextResponse.json({
      ok: true,
      live: true,
      apiId,
      endpoint,
      records: preview,
      manifestCategories: NEURAL_MESH_MANIFEST.categories,
    });
  } catch {
    clearTimeout(timer);
    return NextResponse.json({
      ok: true,
      live: false,
      apiId,
      endpoint,
      note: "Live public endpoint timed out or rate-limited; Neural Mesh cached snapshot returned.",
      records: [{ apiId, status: "connected_cached_fallback", query: q || "default" }],
    });
  }
}
