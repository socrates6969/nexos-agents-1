import type { RepoSnapshotMeta } from "./platform-types";

export interface InspectedRepoFile {
  path: string;
  lineCount: number;
  preview: string;
}

export interface GitHubRepoAnalysis {
  ok: boolean;
  snapshot: RepoSnapshotMeta;
  treeSample: string[];
  files: InspectedRepoFile[];
  promptContext: string;
  error?: string;
}

const CODE_EXTENSIONS = /\.(ts|tsx|js|jsx|py|rs|go|java|rb|cs|cpp|c|h|sql|json|toml|yaml|yml|md|sh)$/i;
const IGNORE_PATHS = /(^|\/)(node_modules|\.next|dist|build|target|\.git|vendor|__pycache__|coverage|\.venv|package-lock\.json|yarn\.lock|pnpm-lock\.yaml)/i;

export function parseGitHubRepoUrl(input: string): { owner: string; repo: string; normalizedUrl: string } | null {
  const clean = input.trim().replace(/\.git$/i, "").replace(/\/+$/, "");
  if (!clean) return null;

  const fullMatch = clean.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)/i);
  if (fullMatch) {
    const owner = fullMatch[1];
    const repo = fullMatch[2];
    return { owner, repo, normalizedUrl: `https://github.com/${owner}/${repo}` };
  }

  const shortMatch = clean.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/);
  if (shortMatch) {
    const owner = shortMatch[1];
    const repo = shortMatch[2];
    return { owner, repo, normalizedUrl: `https://github.com/${owner}/${repo}` };
  }

  return null;
}

/**
 * Fetches live repository metadata, file tree, and key source files from GitHub REST API
 * so Nexos Single Agents, Deep Agents, Swarms, and Hive-Minds can inspect real codebases
 * directly from the Nexos Website.
 */
export async function fetchGitHubRepoContext(input: {
  repoUrl: string;
  task: string;
  branch?: string;
  githubToken?: string;
}): Promise<GitHubRepoAnalysis> {
  const parsed = parseGitHubRepoUrl(input.repoUrl);
  if (!parsed) {
    return {
      ok: false,
      snapshot: {
        fullName: input.repoUrl.trim() || "invalid-repo",
        repoUrl: input.repoUrl.trim(),
        branch: input.branch || "main",
        fileCount: 0,
        inspectedFiles: [],
        summary: "Provide a valid GitHub repository URL (e.g. https://github.com/owner/repo).",
      },
      treeSample: [],
      files: [],
      promptContext: "",
      error: "Invalid GitHub URL format. Expected https://github.com/owner/repo or owner/repo.",
    };
  }

  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "Nexos-Neural-Mesh-Swarm/2.4",
  };
  if (input.githubToken && input.githubToken.trim()) {
    headers.Authorization = `Bearer ${input.githubToken.trim()}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7500);

  try {
    const repoRes = await fetch(`https://api.github.com/repos/${parsed.owner}/${parsed.repo}`, {
      headers,
      signal: controller.signal,
    });
    if (!repoRes.ok) {
      clearTimeout(timer);
      const hint =
        repoRes.status === 404
          ? "Repository not found or private (supply an optional GitHub token for private repos)."
          : repoRes.status === 403
          ? "GitHub API rate limit reached; add an optional GitHub token for higher limits."
          : `GitHub API returned HTTP ${repoRes.status}.`;
      return {
        ok: false,
        snapshot: {
          fullName: `${parsed.owner}/${parsed.repo}`,
          repoUrl: parsed.normalizedUrl,
          branch: input.branch || "main",
          fileCount: 0,
          inspectedFiles: [],
          summary: hint,
        },
        treeSample: [],
        files: [],
        promptContext: `Target GitHub Repo: ${parsed.normalizedUrl} (metadata unavailable: ${hint})`,
        error: hint,
      };
    }

    const repoMeta = (await repoRes.json()) as Record<string, unknown>;
    const defaultBranch = (input.branch && input.branch.trim()) || String(repoMeta.default_branch || "main");
    const language = typeof repoMeta.language === "string" ? repoMeta.language : undefined;
    const description = typeof repoMeta.description === "string" ? repoMeta.description : "";

    // Fetch recursive file tree
    const treeRes = await fetch(
      `https://api.github.com/repos/${parsed.owner}/${parsed.repo}/git/trees/${encodeURIComponent(defaultBranch)}?recursive=1`,
      { headers, signal: controller.signal }
    );
    let allPaths: string[] = [];
    if (treeRes.ok) {
      const treeJson = (await treeRes.json()) as { tree?: { path?: string; type?: string; size?: number }[] };
      allPaths = (treeJson.tree || [])
        .filter((item) => item.type === "blob" && typeof item.path === "string" && !IGNORE_PATHS.test(item.path))
        .map((item) => item.path as string);
    }

    // Score files by relevance to the user's task (e.g. bug/auth/api/route/test/security)
    const taskTokens = input.task
      .toLowerCase()
      .split(/[^a-z0-9_]+/)
      .filter((t) => t.length >= 3);

    const scoredFiles = allPaths
      .filter((p) => CODE_EXTENSIONS.test(p))
      .map((p) => {
        const low = p.toLowerCase();
        let score = 0;
        if (/^(package\.json|cargo\.toml|pyproject\.toml|readme\.md)$/i.test(p)) score += 6;
        if (/(auth|security|api|route|server|middleware|db|payment|billing|agent|mcp|swarm)/i.test(low)) score += 5;
        if (/(^src\/|^app\/|^lib\/)/i.test(low)) score += 3;
        for (const tok of taskTokens) {
          if (low.includes(tok)) score += 7;
        }
        return { path: p, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);

    // Fetch top 4 relevant files in parallel
    const inspectedFiles: InspectedRepoFile[] = [];
    await Promise.all(
      scoredFiles.map(async ({ path: filePath }) => {
        try {
          const contentRes = await fetch(
            `https://api.github.com/repos/${parsed.owner}/${parsed.repo}/contents/${filePath
              .split("/")
              .map(encodeURIComponent)
              .join("/")}?ref=${encodeURIComponent(defaultBranch)}`,
            { headers, signal: controller.signal }
          );
          if (!contentRes.ok) return;
          const fileJson = (await contentRes.json()) as { content?: string; encoding?: string };
          if (typeof fileJson.content === "string" && fileJson.encoding === "base64") {
            const decoded = Buffer.from(fileJson.content.replace(/\n/g, ""), "base64").toString("utf-8");
            const lines = decoded.split(/\r?\n/);
            inspectedFiles.push({
              path: filePath,
              lineCount: lines.length,
              preview: decoded.slice(0, 1800),
            });
          }
        } catch {
          // Skip individual file errors cleanly
        }
      })
    );

    clearTimeout(timer);

    const treeSample = allPaths.slice(0, 40);
    const fullName = `${parsed.owner}/${parsed.repo}`;
    const summary = [
      `Loaded ${fullName} (${defaultBranch})`,
      language ? `Primary language: ${language}` : null,
      `${allPaths.length.toLocaleString("en-US")} source files indexed`,
      inspectedFiles.length > 0 ? `Read ${inspectedFiles.length} high-priority files: ${inspectedFiles.map((f) => f.path).join(", ")}` : null,
    ]
      .filter(Boolean)
      .join(" · ");

    const promptContext = [
      `=== GITHUB REPOSITORY CONTEXT ===`,
      `Repo: ${fullName} (${parsed.normalizedUrl}) | Branch: ${defaultBranch} | Language: ${language || "Mixed"}`,
      description ? `Description: ${description}` : "",
      `Files (${allPaths.length} total, showing sample): ${treeSample.slice(0, 25).join(", ")}`,
      ...inspectedFiles.map(
        (f) => `\n--- FILE: ${f.path} (${f.lineCount} lines, excerpt) ---\n${f.preview.slice(0, 1100)}`
      ),
    ]
      .filter(Boolean)
      .join("\n");

    return {
      ok: true,
      snapshot: {
        fullName,
        repoUrl: parsed.normalizedUrl,
        branch: defaultBranch,
        language,
        fileCount: allPaths.length,
        inspectedFiles: inspectedFiles.map((f) => f.path),
        summary,
      },
      treeSample,
      files: inspectedFiles,
      promptContext,
    };
  } catch (err) {
    clearTimeout(timer);
    const isAbort = err instanceof Error && err.name === "AbortError";
    const msg = isAbort
      ? "GitHub API request timed out after 7.5s; proceeding with repository URL reference."
      : "Unable to reach GitHub API right now; proceeding with repository URL reference.";
    return {
      ok: false,
      snapshot: {
        fullName: `${parsed.owner}/${parsed.repo}`,
        repoUrl: parsed.normalizedUrl,
        branch: input.branch || "main",
        fileCount: 0,
        inspectedFiles: [],
        summary: msg,
      },
      treeSample: [],
      files: [],
      promptContext: `Target GitHub Repo: ${parsed.normalizedUrl} (${msg})`,
      error: msg,
    };
  }
}
