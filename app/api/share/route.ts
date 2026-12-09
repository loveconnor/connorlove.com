import { compilePlan } from "@/lib/composition/compiler";
import { encodeShare } from "@/lib/composition/share";
import { allowShare, clientKey, sameOrigin } from "@/lib/server/limits";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return Response.json({ code: "invalid_input" }, { status: 403 });
  if (!allowShare(clientKey(req))) return Response.json({ code: "rate_limited" }, { status: 429 });
  const raw = await req.text();
  if (raw.length > 8 * 1024) return Response.json({ code: "invalid_input" }, { status: 413 });
  try {
    const { plan } = JSON.parse(raw) as { plan: unknown };
    // Only a plan that compiles cleanly against the registry can be shared.
    const compiled = compilePlan(plan);
    if (!compiled.ok) return Response.json({ code: "invalid_composition" }, { status: 422 });
    return Response.json({ id: encodeShare(compiled.value.plan) }, { headers: { "cache-control": "no-store" } });
  } catch {
    return Response.json({ code: "invalid_input" }, { status: 400 });
  }
}
