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
    const projects = (projectPayload.projects ?? []).map((p: any) => ({
      id: p.id, name: p.name, framework: p.framework, productionDomain: p.targets?.production?.url ?? p.alias?.[0] ?? null
    }));
    const deployments = (deploymentPayload.deployments ?? []).map((d: any) => ({
      id: d.uid, name: d.name, state: d.state, target: d.target, url: d.url,
      createdAt: d.createdAt, readyAt: d.ready
    }));
    return NextResponse.json({ projects, deployments });
  } catch (e) { return fail(e instanceof Error ? e.message : "تعذر الاتصال بـ Vercel.", 502); }
}
