import {
  AXIS_LABEL,
  contactById,
  factById,
  figureById,
  PROJECT_ACCENT,
  getProject,
  headingById,
  mediaById,
  reasonById,
  type Axis,
  type Fact,
  type Media,
  type Project,
} from "@/content/registry";
import { planSchema, type Frame, type Plan, type PlanModule } from "./schema";
import type { ProjectRef, ResolvedFrame, ResolvedModule } from "./types";

// The semantic compiler. Schema validity says a plan is well formed; this
// checks that it is true to the registry: IDs exist and are published, facts
// and media belong to the project they are shown with, and the composition
// rules hold. Only its output reaches a renderer.

export const WORD_BUDGET = 350;
const MAX_MODULES = 6;

const words = (s: string) => s.split(/\s+/).filter(Boolean).length;

export const projectRef = (p: Project): ProjectRef => ({
  id: p.id,
  title: p.title,
  kind: p.kind,
  year: p.year,
  summary: p.summary,
  href: `/projects/${p.id}`,
});

/** A fact can be set as a statement: a claim (not a caveat or a status
 *  line) short enough to take in at a glance at display size. */
export function quotable(f: { kind: string; displayText: string }) {
  return f.kind !== "limitation" && f.kind !== "status" && f.displayText.length <= 130;
}

/** Headings that describe the outcome, and the first modules that make them true. */
const CLAIMING_HEADINGS: Record<string, PlanModule["type"][] | undefined> = {
  "not-documented": ["unknown"],
  "ask-directly": ["unknown", "contact"],
};

export type Rejection = { ok: false; reason: string };
type Accepted<T> = { ok: true; value: T };

export class PlanCompiler {
  private frame: Frame | null = null;
  private resolvedFrame: ResolvedFrame | null = null;
  private accepted: PlanModule[] = [];
  private resolved: ResolvedModule[] = [];
  private usedFacts = new Set<string>();
  private usedMedia = new Set<string>();
  private payloads = new Set<string>();
  private keys = new Map<string, number>();
  private wordCount = 0;
  private hasLead = false;
  private hasComparison = false;
  private hasRecording = false;
  private hasContact = false;
  private hasInk = false;
  private hasGallery = false;
  readonly rejections: string[] = [];

  get moduleCount() {
    return this.resolved.length;
  }

  acceptFrame(frame: Frame): Accepted<ResolvedFrame> | Rejection {
    if (this.frame) return this.reject("frame_repeated");
    const heading = headingById.get(frame.headingId);
    if (!heading) return this.reject("unknown_heading");
    const f = structuredClone(frame);

    // The opening image must be real, published, and a still; otherwise the
    // page opens plainly rather than failing.
    let opening = f.opening ?? "plain";
    let media: Media | null = null;
    if (opening !== "plain") {
      const found = f.mediaId ? mediaById.get(f.mediaId) : undefined;
      if (found && found.kind === "image" && getProject(found.projectId)) media = found;
      else opening = "plain";
    }
    if (media) {
      this.usedMedia.add(media.id);
      // A poster is the page's one large image.
      if (opening === "poster") this.hasLead = true;
    }
    const accent = f.accent ?? (media ? PROJECT_ACCENT[media.projectId] : undefined) ?? "ink";
    const headline = f.headline ?? (frame.family === "answer" ? "standard" : "display");
    f.opening = opening;
    f.mediaId = media?.id ?? null;
    f.accent = accent;
    f.headline = headline;
    this.frame = f;
    this.resolvedFrame = {
      family: f.family,
      density: f.density,
      headingId: f.headingId,
      heading: heading.text,
      accent,
      headline,
      opening,
      media,
    };
    return { ok: true, value: this.resolvedFrame };
  }

  acceptModule(input: PlanModule): Accepted<ResolvedModule> | Rejection {
    const frame = this.frame;
    if (!frame) return this.reject("module_before_frame");
    if (this.resolved.length >= MAX_MODULES) return this.reject("too_many_modules");

    const payload = JSON.stringify(input);
    if (this.payloads.has(payload)) return this.reject("duplicate_module");

    const first = this.resolved.length === 0;
    const m = structuredClone(input);

    // Family ordering rules.
    if (frame.family === "comparison" && first && m.type !== "comparison")
      return this.reject("comparison_must_lead");
    if (frame.family !== "comparison" && m.type === "comparison")
      return this.reject("comparison_outside_family");
    if (frame.family === "story" && first && !["project", "gallery", "statement"].includes(m.type))
      return this.reject("story_must_lead_with_project");
    if (frame.family === "answer" && first && !["answer", "evidence", "contact", "unknown", "statement", "figures"].includes(m.type))
      return this.reject("answer_must_lead_with_answer");

    let out: ResolvedModule | Rejection;
    switch (m.type) {
      case "project":
        out = this.project(m);
        break;
      case "comparison":
        out = this.comparison(m);
        break;
      case "evidence":
        out = this.evidence(m);
        break;
      case "answer":
        out = this.answer(m);
        break;
      case "contact":
        out = this.contact(m);
        break;
      case "unknown":
        out = this.unknown(m);
        break;
      case "gallery":
        out = this.gallery(m);
        break;
      case "statement":
        out = this.statement(m);
        break;
      case "figures":
        out = this.figures(m);
        break;
      case "index":
        out = this.index(m);
        break;
    }
    if ("ok" in out) return out;

    this.payloads.add(payload);
    this.accepted.push(m);
    this.resolved.push(out);
    if (first) this.retitle(m);
    return { ok: true, value: out };
  }

  /** Some headings make a claim about the page: "Not documented here" is
   *  only true above an unknown. If the page actually answers, it takes the
   *  answer's own heading instead. The frame is not sent until its first
   *  module is accepted, so the visitor never sees the wrong one. Edits the
   *  resolved frame in place. */
  private retitle(first: PlanModule) {
    const frame = this.frame;
    const resolved = this.resolvedFrame;
    if (!frame || !resolved) return;
    const allowed = CLAIMING_HEADINGS[frame.headingId];
    if (!allowed || allowed.includes(first.type)) return;
    const own = first.type === "answer" && !CLAIMING_HEADINGS[first.headingId] ? headingById.get(first.headingId) : undefined;
    const next = own ?? headingById.get("selected-work")!;
    frame.headingId = next.id;
    resolved.headingId = next.id;
    resolved.heading = next.text;
    this.rejections.push("heading_retitled");
  }

  /** The normalized plan, once at least one module was accepted. */
  finish(): Accepted<{ plan: Plan; frame: ResolvedFrame; modules: ResolvedModule[] }> | Rejection {
    if (!this.frame || !this.resolvedFrame) return this.reject("no_frame");
    if (this.resolved.length === 0) return this.reject("no_modules");
    return {
      ok: true,
      value: {
        plan: { frame: this.frame, modules: this.accepted },
        frame: this.resolvedFrame,
        modules: this.resolved,
      },
    };
  }

  // ─── Modules ─────────────────────────────────────────────────────────

  private project(m: Extract<PlanModule, { type: "project" }>): ResolvedModule | Rejection {
    const project = getProject(m.projectId);
    if (!project) return this.reject("unknown_project");

    let mediaId = m.mediaId;
    // Every presentation shows the work: a missing image falls back to the cover.
    if (mediaId === null && m.presentation !== "recording") mediaId = project.coverId;
    if (mediaId === null && m.presentation === "recording") {
      mediaId = [...mediaById.values()].find((x) => x.projectId === project.id && x.kind === "video")?.id ?? null;
    }
    let media: Media | null = null;
    if (mediaId !== null) {
      const found = mediaById.get(mediaId);
      if (!found) return this.reject("unknown_media");
      if (found.projectId !== project.id) return this.reject("media_not_owned");
      media = found;
    }
    // A still can never be compiled as a playable recording.
    if (m.presentation === "recording" && media?.kind !== "video") return this.reject("recording_without_video");
    if (m.presentation === "recording" && this.hasRecording) return this.reject("second_recording");
    // Each artifact appears once per view.
    if (media && this.usedMedia.has(media.id)) {
      if (m.presentation === "recording") return this.reject("media_repeated");
      // Show the work anyway: another still from the same project that this
      // page has not used yet, so a row never loses its picture.
      media = [...mediaById.values()].find((x) => x.projectId === project.id && x.kind === "image" && !this.usedMedia.has(x.id)) ?? null;
    }

    let presentation = m.presentation;
    // One primary large presentation per view.
    if ((presentation === "lead" || presentation === "poster") && this.hasLead) presentation = "split";
    // A poster needs a wide still; a phone screen or a video gets a lead.
    if (presentation === "poster" && (!media || media.kind !== "image" || media.height > media.width)) presentation = "lead";

    const facts = this.ownedFacts(m.factIds, project.id);
    if (!facts.ok) return facts;
    const kept = this.fitBudget(facts.value);
    if (!kept.ok) return kept;

    m.presentation = presentation;
    m.mediaId = media?.id ?? null;
    m.factIds = kept.value.map((f) => f.id);
    if (presentation === "lead" || presentation === "poster") this.hasLead = true;
    if (presentation === "recording") this.hasRecording = true;
    if (media) this.usedMedia.add(media.id);
    this.commitFacts(kept.value);

    return {
      key: this.key(`project-${project.id}`),
      label: presentation === "recording" ? `${project.title} recording` : project.title,
      type: "project",
      project: projectRef(project),
      presentation,
      media,
      facts: kept.value,
    };
  }

  private comparison(m: Extract<PlanModule, { type: "comparison" }>): ResolvedModule | Rejection {
    if (this.hasComparison) return this.reject("second_comparison");
    const [a, b] = m.projectIds.map((id) => getProject(id));
    if (!a || !b) return this.reject("unknown_project");
    if (a.id === b.id) return this.reject("comparison_same_project");
    const pick = (p: Project, axis: Axis) =>
      [...factById.values()].find((f) => f.projectId === p.id && f.axis === axis) ?? null;
    const row = (axis: Axis) => ({ axis, label: AXIS_LABEL[axis], values: [pick(a, axis), pick(b, axis)] as [Fact | null, Fact | null] });
    const axes = [...new Set(m.axes)] as Axis[];
    const rows = axes.map(row);
    // A comparison with nothing on both sides is not a comparison: add the
    // axes both projects document, after the ones asked for. Missing evidence
    // is still shown as missing, never invented.
    if (!rows.some((r) => r.values[0] && r.values[1])) {
      for (const axis of Object.keys(AXIS_LABEL) as Axis[]) {
        if (axes.includes(axis)) continue;
        const r = row(axis);
        if (r.values[0] && r.values[1]) {
          rows.push(r);
          axes.push(axis);
        }
        if (rows.filter((x) => x.values[0] && x.values[1]).length >= 2) break;
      }
    }
    const shown = rows.flatMap((r) => r.values.filter((v): v is Fact => v !== null));
    const cost = shown.reduce((n, f) => n + words(f.displayText), 0);
    if (this.wordCount + cost > WORD_BUDGET) return this.reject("over_budget");
    this.wordCount += cost;
    this.commitFacts(shown, false);
    const mediaA = mediaById.get(a.coverId) ?? null;
    const mediaB = mediaById.get(b.coverId) ?? null;
    for (const md of [mediaA, mediaB]) if (md) this.usedMedia.add(md.id);
    m.axes = axes;
    this.hasComparison = true;
    return {
      key: this.key(`comparison-${a.id}-${b.id}`),
      label: `${a.title} and ${b.title}`,
      type: "comparison",
      projects: [projectRef(a), projectRef(b)],
      media: [mediaA, mediaB],
      rows,
    };
  }

  private evidence(m: Extract<PlanModule, { type: "evidence" }>): ResolvedModule | Rejection {
    const project = getProject(m.projectId);
    if (!project) return this.reject("unknown_project");
    const facts = this.ownedFacts(m.factIds, project.id);
    if (!facts.ok) return facts;
    const kept = this.fitBudget(facts.value);
    if (!kept.ok) return kept;
    m.factIds = kept.value.map((f) => f.id);
    this.commitFacts(kept.value);
    // A grid or columns need at least two facts to be a grid.
    const layout = kept.value.length < 2 ? "list" : (m.layout ?? "list");
    m.layout = layout;
    return {
      key: this.key(`evidence-${project.id}`),
      label: `${project.title}, in detail`,
      type: "evidence",
      project: projectRef(project),
      facts: kept.value,
      layout,
    };
  }

  private answer(m: Extract<PlanModule, { type: "answer" }>): ResolvedModule | Rejection {
    const heading = headingById.get(m.headingId);
    if (!heading) return this.reject("unknown_heading");
    const facts: Fact[] = [];
    for (const id of new Set(m.factIds)) {
      const f = factById.get(id);
      if (!f) return this.reject("unknown_fact");
      if (f.projectId !== "profile" && !getProject(f.projectId)) return this.reject("unpublished_fact");
      if (!this.usedFacts.has(f.id)) facts.push(f);
    }
    if (facts.length === 0) return this.reject("repeated_evidence");
    const kept = this.fitBudget(facts);
    if (!kept.ok) return kept;
    m.factIds = kept.value.map((f) => f.id);
    this.commitFacts(kept.value);
    return {
      key: this.key(`answer-${heading.id}`),
      label: heading.text,
      type: "answer",
      heading: heading.text,
      facts: kept.value,
    };
  }

  private contact(m: Extract<PlanModule, { type: "contact" }>): ResolvedModule | Rejection {
    if (this.hasContact) return this.reject("second_contact");
    const ids = [...new Set(m.actionIds)];
    const actions = ids.map((id) => contactById.get(id)).filter((a) => a !== undefined);
    if (actions.length !== ids.length) return this.reject("unknown_action");
    m.actionIds = ids;
    this.hasContact = true;
    const variant = m.variant ?? "inline";
    m.variant = variant;
    return { key: this.key("contact"), label: "Contact", type: "contact", actions, variant };
  }

  private unknown(m: Extract<PlanModule, { type: "unknown" }>): ResolvedModule | Rejection {
    const reason = reasonById.get(m.reasonId);
    if (!reason) return this.reject("unknown_reason");
    const cost = words(reason.text);
    this.wordCount += cost;
    return {
      key: this.key(`unknown-${reason.id}`),
      label: reason.title,
      type: "unknown",
      reasonId: reason.id,
      title: reason.title,
      text: reason.text,
    };
  }

  private gallery(m: Extract<PlanModule, { type: "gallery" }>): ResolvedModule | Rejection {
    if (this.hasGallery) return this.reject("second_gallery");
    const items: Media[] = [];
    for (const id of new Set(m.mediaIds)) {
      const md = mediaById.get(id);
      if (!md) return this.reject("unknown_media");
      if (!getProject(md.projectId)) return this.reject("unpublished_media");
      // Stills only, each shown once per view.
      if (md.kind !== "image" || this.usedMedia.has(md.id)) continue;
      items.push(md);
    }
    if (items.length < 2) return this.reject("gallery_too_small");
    // Each layout is drawn for a number of pictures; fit the count to it.
    let layout = m.layout;
    if (layout === "pair" || items.length === 2) {
      layout = "pair";
      items.length = 2;
    } else if (layout === "mosaic") {
      items.length = Math.min(items.length, 5);
    } else if (layout === "grid") {
      items.length = items.length >= 4 ? 4 : items.length;
      if (items.length === 3) layout = "mosaic";
    }
    for (const md of items) this.usedMedia.add(md.id);
    m.mediaIds = items.map((x) => x.id);
    m.layout = layout;
    this.hasGallery = true;
    const owners = [...new Set(items.map((x) => x.projectId))];
    return {
      key: this.key("gallery"),
      label: owners.length === 1 ? `${getProject(owners[0])!.title}, in pictures` : "In pictures",
      type: "gallery",
      items,
      layout,
    };
  }

  private statement(m: Extract<PlanModule, { type: "statement" }>): ResolvedModule | Rejection {
    const f = factById.get(m.factIds[0]);
    if (!f) return this.reject("unknown_fact");
    const project = f.projectId === "profile" ? null : getProject(f.projectId);
    if (f.projectId !== "profile" && !project) return this.reject("unpublished_fact");
    if (this.usedFacts.has(f.id)) return this.reject("repeated_evidence");
    // A statement is the page's headline claim: a caveat or a status line is
    // true, but it belongs in the facts, not set large.
    if (!quotable(f)) return this.reject("statement_not_quotable");
    const kept = this.fitBudget([f]);
    if (!kept.ok) return kept;
    this.commitFacts(kept.value);
    const tone = m.tone === "ink" && !this.hasInk ? "ink" : "plain";
    if (tone === "ink") this.hasInk = true;
    m.tone = tone;
    return {
      key: this.key(`statement-${f.id}`),
      label: project ? `${project.title}, in short` : "In short",
      type: "statement",
      fact: f,
      project: project ? projectRef(project) : null,
      tone,
    };
  }

  private figures(m: Extract<PlanModule, { type: "figures" }>): ResolvedModule | Rejection {
    const items = [];
    for (const id of new Set(m.figureIds)) {
      const fig = figureById.get(id);
      if (!fig) return this.reject("unknown_figure");
      const project = getProject(fig.projectId);
      const fact = factById.get(fig.factId);
      if (!project || !fact) return this.reject("unpublished_figure");
      items.push({ ...fig, project: projectRef(project), source: fact.source });
    }
    if (items.length < 2) return this.reject("figures_too_small");
    const tone = m.tone === "ink" && !this.hasInk ? "ink" : "plain";
    if (tone === "ink") this.hasInk = true;
    m.figureIds = items.map((x) => x.id);
    m.tone = tone;
    return { key: this.key("figures"), label: "By the numbers", type: "figures", items, tone };
  }

  private index(m: Extract<PlanModule, { type: "index" }>): ResolvedModule | Rejection {
    const list = [];
    for (const id of new Set(m.projectIds)) {
      const p = getProject(id);
      if (!p) return this.reject("unknown_project");
      list.push(p);
    }
    if (list.length < 2) return this.reject("index_too_small");
    const cost = list.reduce((n, p) => n + words(p.summary), 0);
    if (this.wordCount + cost > WORD_BUDGET) return this.reject("over_budget");
    this.wordCount += cost;
    m.projectIds = list.map((p) => p.id);
    return {
      key: this.key("index"),
      label: "The projects",
      type: "index",
      projects: list.map((p) => ({ ...projectRef(p), cover: mediaById.get(p.coverId) ?? null })),
    };
  }

  // ─── Helpers ─────────────────────────────────────────────────────────

  private ownedFacts(ids: string[], projectId: string): Accepted<Fact[]> | Rejection {
    const out: Fact[] = [];
    for (const id of new Set(ids)) {
      const f = factById.get(id);
      if (!f) return this.reject("unknown_fact");
      if (f.projectId !== projectId) return this.reject("fact_not_owned");
      // Evidence is not repeated within a view.
      if (!this.usedFacts.has(f.id)) out.push(f);
    }
    if (out.length === 0) return this.reject("repeated_evidence");
    return { ok: true, value: out };
  }

  /** Trims trailing facts to stay within the view's word budget. */
  private fitBudget(list: Fact[]): Accepted<Fact[]> | Rejection {
    const kept: Fact[] = [];
    let total = this.wordCount;
    for (const f of list) {
      const n = words(f.displayText);
      if (total + n > WORD_BUDGET) break;
      kept.push(f);
      total += n;
    }
    if (kept.length === 0) return this.reject("over_budget");
    return { ok: true, value: kept };
  }

  private commitFacts(list: Fact[], count = true) {
    for (const f of list) {
      this.usedFacts.add(f.id);
      if (count) this.wordCount += words(f.displayText);
    }
  }

  private key(base: string) {
    const n = (this.keys.get(base) ?? 0) + 1;
    this.keys.set(base, n);
    return n === 1 ? base : `${base}-${n}`;
  }

  private reject(reason: string): Rejection {
    this.rejections.push(reason);
    return { ok: false, reason };
  }
}

/** Compile a whole stored plan: previous views, shared links. */
export function compilePlan(input: unknown) {
  const parsed = planSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, reason: "schema" };
  const c = new PlanCompiler();
  const frame = c.acceptFrame(parsed.data.frame);
  if (!frame.ok) return frame;
  for (const m of parsed.data.modules) c.acceptModule(m);
  const done = c.finish();
  if (!done.ok) return done;
  // A stored plan must still compile without losing anything.
  if (done.value.modules.length !== parsed.data.modules.length) return { ok: false as const, reason: "changed" };
  return done;
}
