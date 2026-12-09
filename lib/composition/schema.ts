import { z } from "zod";

// ─── The authoritative plan contract ────────────────────────────────────
// A plan is one frame followed by one to five modules. It contains IDs only.
// The server compiler checks every ID against the published registry.

export const FAMILIES = ["overview", "story", "comparison", "answer"] as const;
export const DENSITIES = ["brief", "balanced", "visual"] as const;
export const PRESENTATIONS = ["lead", "poster", "split", "compact", "recording"] as const;
export const AXIS_IDS = ["purpose", "role", "technology", "interaction"] as const;
export const ACTION_IDS = ["email", "schedule"] as const;
export const MODULE_TYPES = [
  "project",
  "comparison",
  "evidence",
  "answer",
  "contact",
  "unknown",
  "gallery",
  "statement",
  "figures",
  "index",
] as const;

// Art direction the guide controls. Each value maps to a designed treatment;
// none of them can introduce text or media that is not in the catalog.
export const ACCENTS = ["ink", "blue", "green", "amber", "violet"] as const;
export const HEADLINES = ["display", "standard", "quiet"] as const;
export const OPENINGS = ["plain", "poster", "split"] as const;
export const GALLERY_LAYOUTS = ["grid", "mosaic", "strip", "pair"] as const;
export const EVIDENCE_LAYOUTS = ["list", "grid", "columns"] as const;
export const TONES = ["plain", "ink"] as const;
export const CONTACT_VARIANTS = ["inline", "banner"] as const;

const id = z.string().min(1).max(64).regex(/^[a-z0-9.-]+$/);
const factIds = z.array(id).min(1).max(4);

export const frameSchema = z.strictObject({
  type: z.literal("frame"),
  family: z.enum(FAMILIES),
  density: z.enum(DENSITIES),
  headingId: id,
  // Optional so links shared before art direction existed still open.
  accent: z.enum(ACCENTS).optional(),
  headline: z.enum(HEADLINES).optional(),
  opening: z.enum(OPENINGS).optional(),
  mediaId: id.nullable().optional(),
});

export const projectModuleSchema = z.strictObject({
  type: z.literal("project"),
  projectId: id,
  presentation: z.enum(PRESENTATIONS),
  mediaId: id.nullable(),
  factIds,
});

export const comparisonModuleSchema = z.strictObject({
  type: z.literal("comparison"),
  projectIds: z.tuple([id, id]),
  axes: z.array(z.enum(AXIS_IDS)).min(1).max(4),
});

export const evidenceModuleSchema = z.strictObject({
  type: z.literal("evidence"),
  projectId: id,
  factIds,
  layout: z.enum(EVIDENCE_LAYOUTS).optional(),
});

export const answerModuleSchema = z.strictObject({
  type: z.literal("answer"),
  headingId: id,
  factIds,
});

export const contactModuleSchema = z.strictObject({
  type: z.literal("contact"),
  actionIds: z.array(z.enum(ACTION_IDS)).min(1).max(2),
  variant: z.enum(CONTACT_VARIANTS).optional(),
});

export const galleryModuleSchema = z.strictObject({
  type: z.literal("gallery"),
  mediaIds: z.array(id).min(2).max(6),
  layout: z.enum(GALLERY_LAYOUTS),
});

export const statementModuleSchema = z.strictObject({
  type: z.literal("statement"),
  factIds: z.array(id).length(1),
  tone: z.enum(TONES).optional(),
});

export const figuresModuleSchema = z.strictObject({
  type: z.literal("figures"),
  figureIds: z.array(id).min(2).max(4),
  tone: z.enum(TONES).optional(),
});

export const indexModuleSchema = z.strictObject({
  type: z.literal("index"),
  projectIds: z.array(id).min(2).max(6),
});

export const unknownModuleSchema = z.strictObject({
  type: z.literal("unknown"),
  reasonId: id,
});

export const moduleSchema = z.discriminatedUnion("type", [
  projectModuleSchema,
  comparisonModuleSchema,
  evidenceModuleSchema,
  answerModuleSchema,
  contactModuleSchema,
  unknownModuleSchema,
  galleryModuleSchema,
  statementModuleSchema,
  figuresModuleSchema,
  indexModuleSchema,
]);

export const planSchema = z.strictObject({
  frame: frameSchema,
  modules: z.array(moduleSchema).min(1).max(6),
});

export type Frame = z.infer<typeof frameSchema>;
export type PlanModule = z.infer<typeof moduleSchema>;
export type Plan = z.infer<typeof planSchema>;
export type Family = Frame["family"];
export type Density = Frame["density"];
export type Presentation = z.infer<typeof projectModuleSchema>["presentation"];
export type Accent = (typeof ACCENTS)[number];
export type Headline = (typeof HEADLINES)[number];
export type Opening = (typeof OPENINGS)[number];
export type GalleryLayout = (typeof GALLERY_LAYOUTS)[number];
export type EvidenceLayout = (typeof EVIDENCE_LAYOUTS)[number];
export type Tone = (typeof TONES)[number];
export type ContactVariant = (typeof CONTACT_VARIANTS)[number];

// ─── The provider-facing generation schema ─────────────────────────────
// Structured-output providers handle one flat object with nullable fields
// far more reliably than a deep union. Each element is normalized into the
// strict schema above before anything else looks at it.

export const generationElementSchema = z.object({
  type: z.enum(["frame", ...MODULE_TYPES]),
  family: z.enum(FAMILIES).nullable().describe("frame only"),
  density: z.enum(DENSITIES).nullable().describe("frame only"),
  headingId: z.string().nullable().describe("frame and answer"),
  accent: z.enum(ACCENTS).nullable().describe("frame only"),
  headline: z.enum(HEADLINES).nullable().describe("frame only"),
  opening: z.enum(OPENINGS).nullable().describe("frame only"),
  projectId: z.string().nullable().describe("project and evidence"),
  presentation: z.enum(PRESENTATIONS).nullable().describe("project only"),
  mediaId: z.string().nullable().describe("project (owned by projectId) and frame (opening image)"),
  mediaIds: z.array(z.string()).nullable().describe("gallery only: 2-6 image IDs"),
  factIds: z.array(z.string()).nullable().describe("project, evidence, answer: 1-4 IDs; statement: exactly 1"),
  figureIds: z.array(z.string()).nullable().describe("figures only: 2-4 IDs"),
  projectIds: z.array(z.string()).nullable().describe("comparison: exactly two; index: 2-6"),
  layout: z.enum([...GALLERY_LAYOUTS, ...EVIDENCE_LAYOUTS]).nullable().describe("gallery and evidence"),
  tone: z.enum(TONES).nullable().describe("statement and figures"),
  variant: z.enum(CONTACT_VARIANTS).nullable().describe("contact only"),
  axes: z.array(z.enum(AXIS_IDS)).nullable().describe("comparison only"),
  actionIds: z.array(z.enum(ACTION_IDS)).nullable().describe("contact only"),
  reasonId: z.string().nullable().describe("unknown only"),
});
export type GenerationElement = z.infer<typeof generationElementSchema>;

/** Pick only the fields the element's type may carry, then validate strictly. */
export function normalizeElement(el: GenerationElement):
  | { ok: true; value: Frame | PlanModule }
  | { ok: false; reason: string } {
  // Optional style fields left null are omitted; the compiler picks defaults.
  const OPTIONAL = new Set<keyof GenerationElement>(["accent", "headline", "opening", "layout", "tone", "variant"]);
  const pick = (keys: (keyof GenerationElement)[]) => {
    const out: Record<string, unknown> = { type: el.type };
    for (const k of keys) {
      if (OPTIONAL.has(k) && (el[k] === null || el[k] === undefined)) continue;
      out[k] = el[k];
    }
    return out;
  };
  let candidate: Record<string, unknown>;
  switch (el.type) {
    case "frame":
      candidate = pick(["family", "density", "headingId", "accent", "headline", "opening", "mediaId"]);
      break;
    case "project":
      candidate = pick(["projectId", "presentation", "mediaId", "factIds"]);
      break;
    case "comparison":
      candidate = pick(["projectIds", "axes"]);
      break;
    case "evidence":
      candidate = pick(["projectId", "factIds", "layout"]);
      if (candidate.layout && !(EVIDENCE_LAYOUTS as readonly string[]).includes(candidate.layout as string)) delete candidate.layout;
      break;
    case "answer":
      candidate = pick(["headingId", "factIds"]);
      break;
    case "contact":
      candidate = pick(["actionIds", "variant"]);
      break;
    case "unknown":
      candidate = pick(["reasonId"]);
      break;
    case "gallery":
      candidate = pick(["mediaIds", "layout"]);
      if (!(GALLERY_LAYOUTS as readonly string[]).includes(candidate.layout as string)) candidate.layout = "grid";
      break;
    case "statement":
      candidate = pick(["factIds", "tone"]);
      if (Array.isArray(candidate.factIds)) candidate.factIds = candidate.factIds.slice(0, 1);
      break;
    case "figures":
      candidate = pick(["figureIds", "tone"]);
      break;
    case "index":
      candidate = pick(["projectIds"]);
      break;
    default:
      return { ok: false, reason: "unknown_type" };
  }
  const schema = el.type === "frame" ? frameSchema : moduleSchema;
  const parsed = schema.safeParse(candidate);
  return parsed.success
    ? { ok: true, value: parsed.data as Frame | PlanModule }
    : { ok: false, reason: "schema" };
}

// ─── Request contract ───────────────────────────────────────────────────

import { PROMPT_LIMIT } from "./limits";
export { BODY_LIMIT, PROMPT_LIMIT } from "./limits";

export const composeRequestSchema = z.strictObject({
  requestId: z.string().regex(/^[A-Za-z0-9_-]{8,64}$/),
  prompt: z.string().trim().min(1).max(PROMPT_LIMIT),
  contextProjectId: id.nullable().optional(),
  recent: z.array(z.string().max(PROMPT_LIMIT)).max(3).optional(),
  previous: planSchema.nullable().optional(),
});
export type ComposeRequest = z.infer<typeof composeRequestSchema>;
