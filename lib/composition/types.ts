import type { Fact, Figure, Media, Source } from "@/content/registry";
import type {
  Accent,
  ContactVariant,
  Density,
  EvidenceLayout,
  Family,
  GalleryLayout,
  Headline,
  Opening,
  Plan,
  Presentation,
  Tone,
} from "./schema";

/** The trusted data a renderer receives. Built only by the server compiler. */

export type ProjectRef = {
  id: string;
  title: string;
  kind: string;
  year: string;
  summary: string;
  href: string;
};

export type ResolvedFrame = {
  family: Family;
  density: Density;
  headingId: string;
  heading: string;
  accent: Accent;
  headline: Headline;
  opening: Opening;
  /** The opening image, for a poster or split opening. */
  media: Media | null;
};

type Base = { key: string; label: string };

export type ResolvedModule =
  | (Base & {
      type: "project";
      project: ProjectRef;
      presentation: Presentation;
      media: Media | null;
      facts: Fact[];
    })
  | (Base & {
      type: "comparison";
      projects: [ProjectRef, ProjectRef];
      media: [Media | null, Media | null];
      rows: { axis: string; label: string; values: [Fact | null, Fact | null] }[];
    })
  | (Base & { type: "evidence"; project: ProjectRef; facts: Fact[]; layout: EvidenceLayout })
  | (Base & { type: "answer"; heading: string; facts: Fact[] })
  | (Base & {
      type: "contact";
      actions: { id: string; label: string; href: string; detail: string }[];
      variant: ContactVariant;
    })
  | (Base & { type: "gallery"; items: Media[]; layout: GalleryLayout })
  | (Base & { type: "statement"; fact: Fact; project: ProjectRef | null; tone: Tone })
  | (Base & { type: "figures"; items: (Figure & { project: ProjectRef; source: Source })[]; tone: Tone })
  | (Base & { type: "index"; projects: (ProjectRef & { cover: Media | null })[] })
  | (Base & { type: "unknown"; reasonId: string; title: string; text: string });

export type Composition = {
  frame: ResolvedFrame;
  modules: ResolvedModule[];
  plan: Plan;
};

/** Events on the /api/compose NDJSON stream. Every event names its request. */
export type ComposeEvent =
  | { t: "start"; requestId: string; revisionId: string; mode: "model" | "offline" }
  | { t: "frame"; requestId: string; revisionId: string; frame: ResolvedFrame }
  | { t: "module"; requestId: string; revisionId: string; module: ResolvedModule }
  | { t: "complete"; requestId: string; revisionId: string; plan: Plan; contentHash: string }
  | {
      t: "error";
      requestId: string;
      revisionId: string;
      code: ComposeErrorCode;
      /** True when valid modules were already sent. */
      partial: boolean;
    };

export type ComposeErrorCode =
  | "invalid_input"
  | "rate_limited"
  | "unavailable"
  | "provider_failure"
  | "invalid_composition"
  | "deadline";
