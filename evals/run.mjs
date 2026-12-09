// Runs the eval set against a running server and checks structure, family,
// evidence, and factual restraint. Relevance is reviewed by a person.
// Usage: node evals/run.mjs [baseUrl]
import { readFile } from "node:fs/promises";
const base = process.argv[2] ?? "http://localhost:3000";
const cases = JSON.parse(await readFile(new URL("./cases.json", import.meta.url), "utf8"));
const plans = new Map();

async function compose(c) {
  const t0 = Date.now();
  const res = await fetch(`${base}/api/compose`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: base },
    body: JSON.stringify({
      requestId: `eval-${c.id}-${Date.now()}`.slice(0, 64),
      prompt: c.prompt,
      contextProjectId: c.context ?? null,
      previous: c.previousFrom ? plans.get(c.previousFrom) ?? null : null,
    }),
  });
  if (!res.ok) return { error: `http ${res.status}` };
  const events = (await res.text()).trim().split("\n").map((l) => JSON.parse(l));
  const first = events.find((e) => e.t === "module");
  return { events, firstMs: first ? Date.now() - t0 : null, ms: Date.now() - t0, mode: events[0]?.mode };
}

let pass = 0;
for (const c of cases) {
  const r = await compose(c);
  const fails = [];
  const done = r.events?.find((e) => e.t === "complete");
  if (!done) fails.push(r.error ?? `no complete (${r.events?.find((e) => e.t === "error")?.code})`);
  else {
    const plan = done.plan;
    plans.set(c.id, plan);
    // A project is featured by a module about it, or by its pictures or figures.
    const owner = (id) => id.split(".")[0];
    const projects = new Set([
      ...plan.modules.flatMap((m) => (m.projectId ? [m.projectId] : m.projectIds ?? [])),
      ...plan.modules.flatMap((m) => (m.mediaIds ?? []).concat(m.figureIds ?? [], m.type === "answer" ? m.factIds : []).map(owner)),
      ...(plan.frame.mediaId ? [owner(plan.frame.mediaId)] : []),
    ]);
    const types = plan.modules.map((m) => m.type);
    if (c.family && !c.family.includes(plan.frame.family)) fails.push(`family ${plan.frame.family}`);
    if (c.density && !c.density.includes(plan.frame.density)) fails.push(`density ${plan.frame.density}`);
    for (const p of c.include ?? []) if (!projects.has(p)) fails.push(`missing ${p}`);
    for (const p of c.exclude ?? []) if (projects.has(p)) fails.push(`unexpected ${p}`);
    if (c.unknown && !types.includes("unknown")) fails.push("no unknown module");
    // Either honest form passes: the published fact that answers it, or an unknown.
    if (c.answerOrUnknown) {
      const shown = plan.modules.flatMap((m) => m.factIds ?? []);
      if (!types.includes("unknown") && !c.answerOrUnknown.some((f) => shown.includes(f))) fails.push("neither the published answer nor an unknown");
    }
    if (c.contact && !types.includes("contact") && !plan.modules.some((m) => m.factIds?.includes("profile.contact"))) fails.push("no contact");
    if (c.sameProjects) {
      const before = plans.get(c.previousFrom);
      const prev = new Set(before?.modules.flatMap((m) => (m.projectId ? [m.projectId] : [])) ?? []);
      for (const p of prev) if (!projects.has(p)) fails.push(`dropped ${p}`);
    }
  }
  if (!fails.length) pass++;
  console.log(`${fails.length ? "✗" : "✓"} ${c.id.padEnd(22)} ${String(r.firstMs ?? "-").padStart(5)}ms first  ${fails.join(", ")}`);
}
console.log(`\n${pass}/${cases.length} structural checks passed (mode: ${(await compose({ id: "mode", prompt: "hi" })).mode})`);
