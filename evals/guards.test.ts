// Structural and factual-authority checks for the compiler (G02, G03, G04).
// Run: node --import ./evals/alias.mjs --test evals/guards.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { PlanCompiler, compilePlan, WORD_BUDGET } from "@/lib/composition/compiler";
import { normalizeElement, type GenerationElement } from "@/lib/composition/schema";
import { decodeShare, encodeShare } from "@/lib/composition/share";
import { offlinePlan } from "@/lib/composition/offline";
import { factById, facts, figures, figureById, publishedProjects } from "@/content/registry";

const frame = { type: "frame", family: "overview", density: "balanced", headingId: "selected-work" } as const;
const el = (x: Partial<GenerationElement> & { type: GenerationElement["type"] }): GenerationElement => ({
  family: null, density: null, headingId: null, projectId: null, presentation: null, mediaId: null,
  factIds: null, projectIds: null, axes: null, actionIds: null, reasonId: null,
  accent: null, headline: null, opening: null, mediaIds: null, figureIds: null, layout: null, tone: null, variant: null,
  ...x,
} as GenerationElement);
const start = () => {
  const c = new PlanCompiler();
  assert.ok(c.acceptFrame(frame).ok);
  return c;
};

test("unknown IDs are rejected", () => {
  const c = start();
  assert.equal(c.acceptModule({ type: "project", projectId: "acme", presentation: "lead", mediaId: null, factIds: ["acme.x"] }).ok, false);
  assert.equal(c.acceptModule({ type: "project", projectId: "honestui", presentation: "lead", mediaId: null, factIds: ["honestui.nope"] }).ok, false);
  assert.equal(c.acceptModule({ type: "unknown", reasonId: "made-up" }).ok, false);
  assert.equal(new PlanCompiler().acceptFrame({ ...frame, headingId: "Hired at Apple" }).ok, false);
});

test("cross-project facts and media are rejected", () => {
  const c = start();
  assert.equal(c.acceptModule({ type: "project", projectId: "honestui", presentation: "lead", mediaId: "swipz.cover", factIds: ["honestui.purpose"] }).ok, false);
  assert.equal(c.acceptModule({ type: "project", projectId: "honestui", presentation: "lead", mediaId: null, factIds: ["handwork.zig"] }).ok, false);
  assert.equal(c.acceptModule({ type: "evidence", projectId: "swipz", factIds: ["honestui.role"] }).ok, false);
});

test("a still can never compile as a playable recording", () => {
  const c = start();
  const r = c.acceptModule({ type: "project", projectId: "handwork", presentation: "recording", mediaId: "handwork.desktop-review", factIds: ["handwork.purpose"] });
  assert.equal(r.ok, false);
  const ok = c.acceptModule({ type: "project", projectId: "handwork", presentation: "recording", mediaId: "handwork.task-recording", factIds: ["handwork.purpose"] });
  assert.ok(ok.ok && ok.value.type === "project" && ok.value.media?.kind === "video");
  const swipz = c.acceptModule({ type: "project", projectId: "swipz", presentation: "recording", mediaId: null, factIds: ["swipz.purpose"] });
  assert.equal(swipz.ok, false, "a project without a recording cannot use the recording presentation");
});

test("extra fields, scripts, and URLs never reach the renderer", () => {
  const injected = { ...el({ type: "project", projectId: "honestui", presentation: "lead", factIds: ["honestui.purpose"] }), html: "<script>alert(1)</script>", href: "https://evil.example" } as GenerationElement;
  const n = normalizeElement(injected);
  assert.ok(n.ok);
  assert.equal(JSON.stringify(n.value).includes("evil"), false);
  assert.equal(JSON.stringify(n.value).includes("script"), false);
  assert.equal(compilePlan({ frame, modules: [{ type: "contact", actionIds: ["email"], href: "https://evil.example" }] }).ok, false);
  assert.equal(normalizeElement(el({ type: "project", projectId: "<img src=x>", presentation: "lead", factIds: ["x"] })).ok, false);
});

test("only registry text is rendered: facts resolve to reviewed displayText", () => {
  const c = start();
  const r = c.acceptModule({ type: "answer", headingId: "about-connor", factIds: ["profile.location"] });
  assert.ok(r.ok && r.value.type === "answer");
  assert.equal(r.value.facts[0].displayText, factById.get("profile.location")!.displayText);
});

test("composition rules: family ordering, one lead, one comparison, no repeats", () => {
  const story = new PlanCompiler();
  story.acceptFrame({ ...frame, family: "story" });
  assert.equal(story.acceptModule({ type: "evidence", projectId: "honestui", factIds: ["honestui.stack"] }).ok, false);

  const overview = start();
  assert.equal(overview.acceptModule({ type: "comparison", projectIds: ["honestui", "handwork"], axes: ["purpose"] }).ok, false);
  const a = overview.acceptModule({ type: "project", projectId: "honestui", presentation: "lead", mediaId: null, factIds: ["honestui.purpose"] });
  const b = overview.acceptModule({ type: "project", projectId: "swipz", presentation: "lead", mediaId: null, factIds: ["swipz.purpose"] });
  assert.ok(a.ok && b.ok && b.value.type === "project" && b.value.presentation === "split", "second lead is downgraded");
  assert.equal(overview.acceptModule({ type: "evidence", projectId: "honestui", factIds: ["honestui.purpose"] }).ok, false, "evidence is not repeated");

  const cmp = new PlanCompiler();
  cmp.acceptFrame({ ...frame, family: "comparison" });
  assert.equal(cmp.acceptModule({ type: "comparison", projectIds: ["honestui", "honestui"], axes: ["role"] }).ok, false);
  const ok = cmp.acceptModule({ type: "comparison", projectIds: ["honestui", "swipz"], axes: ["role", "interaction"] });
  assert.ok(ok.ok);
  assert.equal(cmp.acceptModule({ type: "comparison", projectIds: ["handwork", "swipz"], axes: ["role"] }).ok, false);
});

test("comparison prioritizes shared requested axes without duplicates", () => {
  const c = new PlanCompiler();
  c.acceptFrame({ ...frame, family: "comparison" });
  const r = c.acceptModule({ type: "comparison", projectIds: ["lovesans", "honestui"], axes: ["interaction", "role", "role", "purpose"] });
  assert.ok(r.ok && r.value.type === "comparison");
  assert.deepEqual(r.value.rows.map((row) => row.axis), ["role", "purpose"]);
});

test("word budget holds", () => {
  const c = start();
  const ids = ["honestui", "handwork", "swipz", "clove-colors", "tokenizer"];
  for (const p of ids) {
    const facts = [...factById.values()].filter((f) => f.projectId === p).slice(0, 4).map((f) => f.id);
    c.acceptModule({ type: "evidence", projectId: p, factIds: facts });
  }
  const done = c.finish();
  assert.ok(done.ok);
  const words = done.value.modules
    .flatMap((m) => ("facts" in m ? m.facts : []))
    .reduce((n, f) => n + f.displayText.split(/\s+/).length, 0);
  assert.ok(words <= WORD_BUDGET, `${words} words`);
});

test("at most six modules", () => {
  const c = start();
  for (const p of ["honestui", "handwork", "swipz", "clove-colors", "tokenizer", "lovesans"])
    assert.ok(c.acceptModule({ type: "project", projectId: p, presentation: "compact", mediaId: null, factIds: [`${p}.purpose`] }).ok);
  assert.equal(c.acceptModule({ type: "contact", actionIds: ["email"] }).ok, false);
});

test("art direction: a bad opening image falls back to a plain opening", () => {
  const c = new PlanCompiler();
  const r = c.acceptFrame({ ...frame, opening: "poster", mediaId: "handwork.task-recording" });
  assert.ok(r.ok && r.value.opening === "plain" && r.value.media === null);
});

test("figures quote published facts only", () => {
  const c = start();
  assert.equal(c.acceptModule({ type: "figures", figureIds: ["made-up.users", "swipz.restaurants"] }).ok, false);
  const r = c.acceptModule({ type: "figures", figureIds: ["swipz.restaurants", "lovesans.weights"] });
  assert.ok(r.ok && r.value.type === "figures" && r.value.items.every((i) => factById.has(i.factId)));
});

test("gallery: stills only, never repeated, fitted to its layout", () => {
  const c = start();
  c.acceptModule({ type: "project", projectId: "honestui", presentation: "lead", mediaId: "honestui.cover", factIds: ["honestui.purpose"] });
  const r = c.acceptModule({ type: "gallery", mediaIds: ["honestui.cover", "honestui.landing-recording", "honestui.theme", "swipz.cover"], layout: "grid" });
  assert.ok(r.ok && r.value.type === "gallery");
  assert.deepEqual(r.value.items.map((m) => m.id), ["honestui.theme", "swipz.cover"]);
  assert.equal(r.value.layout, "pair");
});

test("only one inverted section per page", () => {
  const c = start();
  const a = c.acceptModule({ type: "statement", factIds: ["swipz.scope"], tone: "ink" });
  const b = c.acceptModule({ type: "figures", figureIds: ["swipz.restaurants", "swipz.gestures"], tone: "ink" });
  assert.ok(a.ok && a.value.type === "statement" && a.value.tone === "ink");
  assert.ok(b.ok && b.value.type === "figures" && b.value.tone === "plain");
});

test("every compact or split entry shows the work, even without a chosen image", () => {
  const c = new PlanCompiler();
  c.acceptFrame(frame);
  const r = c.acceptModule({ type: "project", projectId: "clove-colors", presentation: "compact", mediaId: null, factIds: ["clove-colors.private"] });
  assert.ok(r.ok && r.value.type === "project");
  assert.ok(r.value.media, "falls back to the project cover");
});

test("a comparison always compares something both projects document", () => {
  const c = new PlanCompiler();
  c.acceptFrame({ ...frame, family: "comparison" });
  const r = c.acceptModule({ type: "comparison", projectIds: ["lovesans", "tokenizer"], axes: ["technology"] });
  assert.ok(r.ok && r.value.type === "comparison");
  assert.deepEqual(r.value.rows.map((row) => row.axis), ["purpose", "role"]);
  assert.ok(r.value.rows.some((row) => row.values[0] && row.values[1]), "at least one complete row");
});

test("a page that answers is never headed 'Not documented here'", () => {
  const c = new PlanCompiler();
  const f = c.acceptFrame({ type: "frame", family: "answer", density: "brief", headingId: "not-documented" });
  assert.ok(f.ok);
  assert.ok(c.acceptModule({ type: "answer", headingId: "not-documented", factIds: ["honestui.docs"] }).ok);
  const done = c.finish();
  assert.ok(done.ok);
  assert.equal(done.value.plan.frame.headingId, "selected-work");
  assert.equal(done.value.frame.heading, "Selected work");

  // Above an unknown, the heading is true and stays.
  const u = new PlanCompiler();
  u.acceptFrame({ type: "frame", family: "answer", density: "brief", headingId: "not-documented" });
  assert.ok(u.acceptModule({ type: "unknown", reasonId: "missing-evidence" }).ok);
  const ud = u.finish();
  assert.ok(ud.ok);
  assert.equal(ud.value.frame.headingId, "not-documented");
});

test("fact citations stay out of the visible answer, including multi-source facts", () => {
  const languages = factById.get("profile.languages")!;
  assert.match(languages.displayText, /systems coursework\.$/);
  assert.equal(languages.source.href, "https://github.com/loveconnor/resume");
  assert.equal(languages.additionalSources?.[0].href, "/connor.md");
  for (const fact of factById.values()) {
    assert.doesNotMatch(fact.displayText, /\[[^\]]+\]\(/, fact.id);
    assert.ok(!fact.source.href.startsWith("#"), fact.id);
  }
});

test("homepage requests compile with distinct opening evidence", () => {
  for (const [prompt, expected] of [
    ["Show me the design.", "lovesans.landing"],
    ["Go into the engineering.", "handwork.task-recording"],
    ["Give me a quick introduction.", "profile.background"],
  ]) {
    const plan = offlinePlan({ requestId: "example01", prompt });
    const result = compilePlan(plan);
    assert.ok(result.ok, prompt);
    const first = result.value.plan.modules[0];
    assert.equal(first.type === "project" ? first.mediaId : first.type === "statement" ? first.factIds[0] : null, expected);
  }
});

test("tradeoffs lead with a sourced answer and respect the attached project", () => {
  const prompt = "I have 30 seconds. Show me one project where Connor made a hard engineering tradeoff and explain what he gave up.";
  for (const contextProjectId of [null, "swipz", "handwork", "honestui", "tokenizer", "lovesans"]) {
    const result = compilePlan(offlinePlan({ requestId: "tradeoff01", prompt, contextProjectId }));
    assert.ok(result.ok);
    const { frame, modules } = result.value;
    assert.equal(frame.family, "answer");
    assert.equal(frame.media, null);
    const first = modules[0];
    if (contextProjectId === "lovesans") {
      assert.equal(first.type, "unknown");
    } else {
      assert.equal(first.type, "answer");
      assert.equal(first.facts[0].id, `${contextProjectId ?? "clove-colors"}.tradeoff`);
      if (!contextProjectId) assert.match(first.facts[0].displayText, /export a file/);
    }
  }
});

test("published facts and figures have unique IDs and valid sources", () => {
  assert.equal(facts.length, factById.size);
  assert.equal(figures.length, figureById.size);
  for (const figure of figures) assert.equal(factById.get(figure.factId)?.projectId, figure.projectId);
});

test("every project pair keeps only mutually documented fields through sharing", () => {
  for (const [i, a] of publishedProjects.entries()) {
    for (const b of publishedProjects.slice(i + 1)) {
      const compiler = new PlanCompiler();
      compiler.acceptFrame({ ...frame, family: "comparison" });
      const result = compiler.acceptModule({
        type: "comparison", projectIds: [a.id, b.id], axes: ["purpose", "role", "technology", "interaction"],
      });
      assert.ok(result.ok && result.value.type === "comparison");
      const compiled = compiler.finish();
      assert.ok(compiled.ok);
      const shared = decodeShare(encodeShare(compiled.value.plan));
      assert.deepEqual(shared?.modules, compiled.value.modules);
      const expected = ["purpose", "role", "technology", "interaction"].filter((axis) =>
        [a, b].every((project) => facts.some((fact) => fact.projectId === project.id && fact.axis === axis)),
      );
      assert.deepEqual(result.value.rows.map((row) => row.axis), expected);
      for (const row of result.value.rows) {
        assert.deepEqual(row.values.map((fact) => fact.projectId), [a.id, b.id]);
      }
    }
  }
});

test("the quick tour gives concrete examples and the minimal specimen stays focused", () => {
  const tour = offlinePlan({ requestId: "tourTest01", prompt: "Give me a quick introduction." });
  const facts = tour.modules.flatMap((m) => m.type === "project" ? m.factIds : []);
  assert.deepEqual(facts, ["honestui.this-site", "handwork.zig", "swipz.gestures"]);
  const type = compilePlan(offlinePlan({
    requestId: "typeTest01", prompt: "Only show the typeface, with the least text possible.", previous: tour,
  }));
  assert.ok(type.ok);
  assert.equal(type.value.frame.heading, "LoveSans");
  assert.equal(type.value.modules.length, 1);
  assert.deepEqual(decodeShare(encodeShare(type.value.plan))?.modules, type.value.modules);
});
