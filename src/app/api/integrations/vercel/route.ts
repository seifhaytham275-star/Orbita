import { NextResponse } from "next/server";
import { getPlatformToken, platformFetch } from "@/lib/integrations/platform-token";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });
export async function GET(request: Request) {
  try {
    const token = await getPlatformToken("vercel");
    if (!token) return fail("وصّل حساب Vercel أولًا.", 409);
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get("projectId");
    const deploymentId = searchParams.get("deploymentId");
    if (deploymentId) {
      if (deploymentId.length > 200 || !/^[a-zA-Z0-9._-]+$/.test(deploymentId)) return fail("معرّف deployment غير صالح.");
      const events = await platformFetch(`https://api.vercel.com/v3/deployments/${encodeURIComponent(deploymentId)}/events?limit=100&direction=backward`, token);
      return NextResponse.json({ events });
    }
    const [projectPayload, deploymentPayload] = await Promise.all([
      platformFetch("https://api.vercel.com/v9/projects?limit=30", token),
      platformFetch(`https://api.vercel.com/v6/deployments?limit=20${projectId ? `&projectId=${encodeURIComponent(projectId)}` : ""}`, token)
    ]);
    const projectRows = (projectPayload as { projects?: Record<string, unknown>[] }).projects ?? [];
    const deploymentRows = (deploymentPayload as { deployments?: Record<string, unknown>[] }).deployments ?? [];
    const projects = projectRows.map(p => {
      const targets = p.targets as { production?: { url?: string } } | undefined;
      const aliases = Array.isArray(p.alias) ? p.alias : [];
      return {
        id: typeof p.id === "string" ? p.id : "",
        name: typeof p.name === "string" ? p.name : "Unnamed project",
        framework: typeof p.framework === "string" ? p.framework : null,
        productionDomain: targets?.production?.url ?? (typeof aliases[0] === "string" ? aliases[0] : null)
      };
    });
    const deployments = deploymentRows.map(d => ({
      id: typeof d.uid === "string" ? d.uid : "",
      name: typeof d.name === "string" ? d.name : "Deployment",
      state: typeof d.state === "string" ? d.state : "UNKNOWN",
      target: typeof d.target === "string" ? d.target : undefined,
      url: typeof d.url === "string" ? d.url : undefined,
      createdAt: typeof d.createdAt === "number" ? d.createdAt : undefined,
      readyAt: typeof d.ready === "number" ? d.ready : undefined
    }));
    return NextResponse.json({ projects, deployments });
  } catch (e) { return fail(e instanceof Error ? e.message : "تعذر الاتصال بـ Vercel.", 502); }
}
