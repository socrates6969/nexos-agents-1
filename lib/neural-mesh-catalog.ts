import manifestData from "./neural-mesh-manifest.json";

export interface PublicApiConnector {
  apiName: string;
  apiId: string;
  baseUrl: string;
  sampleEndpoint: string;
  auth: string;
}

export interface NeuralMeshProgram {
  id: string;
  name: string;
  path: string;
  zone: string;
  folder: string;
  lang: "Rust" | "Python" | "Rust+Python" | string;
  category: string;
  apiId: string;
  apiName: string;
  summary: string;
}

export interface NeuralMeshManifest {
  generatedFrom: string;
  totalPrograms: number;
  rustCount: number;
  pythonCount: number;
  outsideSrcCount: number;
  srcRootCount: number;
  srcBinCount: number;
  srcSubfolderCount: number;
  categories: Record<string, PublicApiConnector>;
  categoryCounts: Record<string, number>;
  folderCounts: Record<string, number>;
  programs: NeuralMeshProgram[];
}

export const NEURAL_MESH_MANIFEST = manifestData as unknown as NeuralMeshManifest;

export function searchNeuralMeshPrograms(opts: {
  query?: string;
  category?: string;
  lang?: string;
  zone?: string;
  limit?: number;
}): { totalMatches: number; items: NeuralMeshProgram[] } {
  const q = (opts.query || "").trim().toLowerCase();
  const cat = opts.category && opts.category !== "all" ? opts.category : "";
  const lang = opts.lang && opts.lang !== "all" ? opts.lang.toLowerCase() : "";
  const zone = opts.zone && opts.zone !== "all" ? opts.zone : "";
  const limit = Math.max(1, Math.min(100, opts.limit || 36));

  const filtered = NEURAL_MESH_MANIFEST.programs.filter((p) => {
    if (cat && p.category !== cat) return false;
    if (lang && !p.lang.toLowerCase().includes(lang)) return false;
    if (zone) {
      if (zone === "src-subfolders") {
        if (!p.zone.startsWith("src/") || p.zone === "src/bin") return false;
      } else if (p.zone !== zone) {
        return false;
      }
    }
    if (q) {
      return (
        p.name.toLowerCase().includes(q) ||
        p.path.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.folder.toLowerCase().includes(q) ||
        p.apiName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return { totalMatches: filtered.length, items: filtered.slice(0, limit) };
}

export function pickNeuralMeshProgramsForTask(task: string, limit = 5): NeuralMeshProgram[] {
  const tokens = task
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3);
  if (tokens.length === 0) {
    return NEURAL_MESH_MANIFEST.programs.slice(0, limit);
  }
  const scored = NEURAL_MESH_MANIFEST.programs.map((p) => {
    const hay = `${p.name} ${p.folder} ${p.summary} ${p.path}`.toLowerCase();
    let score = 0;
    for (const tok of tokens) {
      if (hay.includes(tok)) score += 3;
    }
    if (p.id === "hebbwise_hebbian_router_core") score += 2;
    return { p, score };
  });
  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.p);
}
