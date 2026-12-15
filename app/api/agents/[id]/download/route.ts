import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-server";
import { buildZipArchive, generateAgentCodeBundle } from "@/lib/agent-codegen";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const { id } = await context.params;
  const ag = user.agents.find((a) => a.id === id);
  if (!ag) {
    return NextResponse.json({ error: "Agent not found." }, { status: 404 });
  }

  const url = new URL(req.url);
  const mode = url.searchParams.get("mode") === "standalone" ? "standalone" : "with-harness";
  const lang = url.searchParams.get("lang") === "py" ? "py" : "ts";
  const format = url.searchParams.get("format") || "zip";

  const bundle = generateAgentCodeBundle(ag, {
    mode,
    lang,
    mcpUrl: `${url.origin}/api/mcp`,
  });

  if (format === "preview") {
    return NextResponse.json({
      folderName: bundle.folderName,
      mode,
      lang,
      files: bundle.files,
    });
  }

  const zipBytes = buildZipArchive(bundle.files);
  return new NextResponse(Buffer.from(zipBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${bundle.folderName}.zip"`,
      "Cache-Control": "no-store",
    },
  });
}
