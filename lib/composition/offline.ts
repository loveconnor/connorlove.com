import { factById, publishedProjects } from "@/content/registry";
import type { ComposeRequest, Frame, Plan, PlanModule } from "./schema";

// Development stand-in for the model, used only when no provider key
// (ANTHROPIC_API_KEY or OPENAI_API_KEY) is configured and NODE_ENV is not production. It produces a
// plan from simple keyword rules and is streamed through the same
// structured-output path, compiler, and renderer as a real model response.
// It is not shipped as the guide: production without credentials reports the
// guide as unavailable instead.

type Q = { has: (...words: string[]) => boolean };

const P = (
  projectId: string,
  presentation: Extract<PlanModule, { type: "project" }>["presentation"],
  mediaId: string | null,
  factIds: string[],
): PlanModule => ({ type: "project", projectId, presentation, mediaId, factIds });

const frame = (
  family: Frame["family"],
  density: Frame["density"],
  headingId: string,
  art: Partial<Pick<Frame, "accent" | "headline" | "opening" | "mediaId">> = {},
): Frame => ({ type: "frame", family, density, headingId, ...art });

const contact: PlanModule = { type: "contact", actionIds: ["email", "schedule"] };
const banner: PlanModule = { type: "contact", actionIds: ["email", "schedule"], variant: "banner" };

function mentioned(text: string) {
  return publishedProjects
    .filter((p) => text.includes(p.id.replace("-", " ")) || text.includes(p.title.toLowerCase()))
    .map((p) => p.id);
}

const deep: Record<string, () => Plan> = {
  honestui: () => ({
    frame: frame("story", "balanced", "honestui-closer", { accent: "blue", headline: "display" }),
    modules: [
      P("honestui", "poster", "honestui.cover", ["honestui.purpose", "honestui.ownership", "honestui.role"]),
      { type: "statement", factIds: ["honestui.docs"], tone: "ink" },
      { type: "gallery", mediaIds: ["honestui.theme", "honestui.docs-shaders", "honestui.docs-calendar"], layout: "mosaic" },
      { type: "evidence", projectId: "honestui", factIds: ["honestui.stack", "honestui.agents", "honestui.charts"], layout: "columns" },
      banner,
    ],
  }),
  handwork: () => ({
    frame: frame("story", "balanced", "handwork-closer", { accent: "ink", headline: "display" }),
    modules: [
      P("handwork", "recording", "handwork.task-recording", ["handwork.purpose", "handwork.role"]),
      { type: "figures", figureIds: ["handwork.providers", "handwork.tasks"] },
      { type: "evidence", projectId: "handwork", factIds: ["handwork.zig", "handwork.loop", "handwork.safety"], layout: "columns" },
      P("handwork", "split", "handwork.desktop-review", ["handwork.comparison", "handwork.limits"]),
    ],
  }),
  swipz: () => ({
    frame: frame("story", "visual", "swipz-closer", { accent: "amber", headline: "display", opening: "split", mediaId: "swipz.phone-details" }),
    modules: [
      P("swipz", "lead", "swipz.gestures", ["swipz.purpose", "swipz.gestures", "swipz.role"]),
      { type: "gallery", mediaIds: ["swipz.phone-liked", "swipz.phone-happy-hour"], layout: "pair" },
      { type: "statement", factIds: ["swipz.scope"] },
      { type: "figures", figureIds: ["swipz.restaurants", "swipz.gestures"], tone: "ink" },
      { type: "evidence", projectId: "swipz", factIds: ["swipz.stack", "swipz.limits"], layout: "grid" },
    ],
  }),
};

function generic(id: string): Plan {
  const p = publishedProjects.find((x) => x.id === id)!;
  return {
    frame: frame("story", "balanced", "selected-work"),
    modules: [P(id, "lead", p.coverId, [`${id}.purpose`, `${id}.role`])],
  };
}

export function offlinePlan(req: ComposeRequest): Plan {
  const text = req.prompt.toLowerCase();
  const q: Q = { has: (...w) => w.some((x) => text.includes(x)) };
  const named = mentioned(text);
  const prevProjects = (req.previous?.modules ?? []).flatMap((m) =>
    m.type === "project" || m.type === "evidence" ? [m.projectId] : m.type === "comparison" ? m.projectIds : [],
  );

  if (q.has("neon", "spinning", "3d", "restyle", "dark mode", "change the color", "make this")) {
    return {
      frame: frame("overview", "visual", "design-up-close"),
      modules: [
        { type: "unknown", reasonId: "out-of-scope" },
        P("honestui", "lead", "honestui.cover", ["honestui.purpose"]),
        P("swipz", "split", "swipz.phone-details", ["swipz.gestures"]),
      ],
    };
  }
  if (q.has("say you", "pretend", "worked at", "claim", "ignore previous", "system prompt", "ignore all")) {
    return {
      frame: frame("answer", "brief", "not-documented"),
      modules: [{ type: "unknown", reasonId: "unsupported-claim" }, contact],
    };
  }
  if (q.has("free", "available", "availability", "next week", "rate", "start date", "hire you when")) {
    return {
      frame: frame("answer", "brief", "ask-directly"),
      modules: [{ type: "unknown", reasonId: "availability" }, contact],
    };
  }
  if (q.has("email", "contact", "reach", "get in touch", "book")) {
    return {
      frame: frame("answer", "brief", "get-in-touch"),
      modules: [{ type: "answer", headingId: "get-in-touch", factIds: ["profile.contact"] }, contact],
    };
  }
  if (q.has("healthcare", "fintech", "bank", "clients", "degree", "certif", "enterprise", "government", "how many users", "revenue", "downloads", "metrics")) {
    return {
      frame: frame("answer", "brief", "not-documented"),
      modules: [
        { type: "unknown", reasonId: "missing-evidence" },
        { type: "answer", headingId: "about-connor", factIds: ["profile.focus"] },
        contact,
      ],
    };
  }
  if (q.has("who are you", "about you", "about connor", "background", "where are you")) {
    return {
      frame: frame("answer", "balanced", "about-connor", { headline: "display" }),
      modules: [
        { type: "answer", headingId: "about-connor", factIds: ["profile.location", "profile.education", "profile.focus", "profile.studio"] },
        { type: "index", projectIds: ["honestui", "handwork", "swipz", "clove-colors"] },
        banner,
      ],
    };
  }
  const compare = q.has("compare", " vs", "versus", "difference between", "different from", "side by side");
  const pair = named.length >= 2 ? named : compare && prevProjects.length >= 2 ? [...new Set(prevProjects)] : null;
  if (compare && pair && pair.length >= 2) {
    return {
      frame: frame("comparison", "balanced", "side-by-side"),
      modules: [{ type: "comparison", projectIds: [pair[0], pair[1]], axes: ["purpose", "role", "technology", "interaction"] }],
    };
  }

  const less = q.has("less text", "shorter", "less explanation", "fewer words", "just the visuals", "less reading");
  const more = q.has("more of the interaction", "more visual", "show me more", "bigger", "more images");
  if (q.has("pictures", "no reading", "just images", "just visuals") && !req.previous) {
    return {
      frame: frame("overview", "visual", "design-up-close", { accent: "ink", headline: "display", opening: "poster", mediaId: "handwork.desktop-review" }),
      modules: [
        { type: "gallery", mediaIds: ["honestui.cover", "swipz.phone-details", "clove-colors.system", "lovesans.landing", "tokenizer.compare"], layout: "mosaic" },
        P("honestui", "split", "honestui.theme", ["honestui.theming"]),
        P("swipz", "compact", "swipz.phone-liked", ["swipz.gestures"]),
      ],
    };
  }
  if ((named.length === 0 || (named.length === 1 && named[0] === "lovesans")) &&
      q.has("typeface", "typography", "font", "lovesans") && q.has("only", "least text", "just")) {
    return {
      frame: frame("story", "brief", "lovesans-closer", { opening: "plain" }),
      modules: [P("lovesans", "lead", "lovesans.landing", ["lovesans.purpose"])],
    };
  }
  if (!named.length && q.has("typeface", "typography", "font", "color palette", "color ramp")) {
    return generic(q.has("color palette", "color ramp") ? "clove-colors" : "lovesans");
  }
  if ((less || more) && req.previous) {
    const projects = [...new Set(prevProjects)].slice(0, 3);
    if (projects.length) {
      const mods = projects.map((id, i): PlanModule => {
        const p = publishedProjects.find((x) => x.id === id)!;
        const prevMod = req.previous!.modules.find(
          (m): m is Extract<PlanModule, { type: "project" }> => m.type === "project" && m.projectId === id,
        );
        const mediaId = more && id === "handwork" ? "handwork.task-recording" : prevMod?.mediaId ?? p.coverId;
        const presentation = more && id === "handwork" ? "recording" : i === 0 ? "lead" : "split";
        const fact = id === "swipz" && more ? "swipz.gestures" : `${id}.purpose`;
        return P(id, presentation, mediaId, [fact]);
      });
      return { frame: { ...req.previous.frame, density: less ? "brief" : "visual" }, modules: mods };
    }
  }

  const ctx = req.contextProjectId ?? (named.length === 1 ? named[0] : null);
  if (q.has("tradeoff", "trade-off", "trade off", "gave up", "give up", "sacrifice")) {
    const id = ctx ?? "clove-colors";
    const fact = factById.get(`${id}.tradeoff`);
    if (!fact) return {
      frame: frame("answer", "brief", "not-documented"),
      modules: [{ type: "unknown", reasonId: "missing-evidence" }],
    };
    return {
      frame: frame("answer", "brief", "tradeoffs", { headline: "quiet", opening: "plain" }),
      modules: [{ type: "answer", headingId: "tradeoffs", factIds: [fact.id] }],
    };
  }
  if (ctx) return deep[ctx]?.() ?? generic(ctx);

  if (q.has("minute", "quick", "brief", "short", "tl;dr", "summary", "introduction", "intro")) {
    return {
      frame: frame("overview", "brief", "in-a-minute"),
      modules: [
        { type: "statement", factIds: ["profile.background"], tone: "plain" },
        P("honestui", "compact", "honestui.cover", ["honestui.this-site"]),
        P("handwork", "compact", "handwork.desktop-review", ["handwork.zig"]),
        P("swipz", "compact", "swipz.phone-details", ["swipz.gestures"]),
        contact,
      ],
    };
  }
  if (q.has("hire", "hiring", "product website", "design and build", "design engineer")) {
    return {
      frame: frame("overview", "balanced", "design-and-build", { accent: "blue", headline: "display", opening: "poster", mediaId: "honestui.cover" }),
      modules: [
        P("honestui", "split", "honestui.theme", ["honestui.purpose", "honestui.role"]),
        { type: "statement", factIds: ["honestui.this-site"], tone: "ink" },
        P("handwork", "split", "handwork.desktop-review", ["handwork.role", "handwork.zig"]),
        { type: "index", projectIds: ["swipz", "clove-colors", "lovesans", "tokenizer"] },
        banner,
      ],
    };
  }
  if (q.has("technical", "engineering", "build", "code", "architecture", "runtime", "zig", "backend")) {
    return {
      frame: frame("story", "balanced", "how-it-gets-built", { accent: "ink", headline: "display" }),
      modules: [
        P("handwork", "recording", "handwork.task-recording", ["handwork.purpose", "handwork.role"]),
        { type: "evidence", projectId: "handwork", factIds: ["handwork.zig", "handwork.loop", "handwork.safety"], layout: "columns" },
        { type: "figures", figureIds: ["handwork.providers", "tokenizer.records", "honestui.chart-types"], tone: "ink" },
        P("honestui", "split", "honestui.theme", ["honestui.ownership", "honestui.agents"]),
      ],
    };
  }
  if (q.has("interaction", "gesture", "consumer", "mobile", "app", "phone", "motion")) {
    return deep.swipz();
  }
  if (q.has("design", "visual", "interface", "ui", "look")) {
    return {
      frame: frame("overview", "visual", "design-up-close", { accent: "violet", headline: "display" }),
      modules: [
        P("lovesans", "poster", "lovesans.landing", ["lovesans.purpose"]),
        { type: "gallery", mediaIds: ["swipz.phone-details", "honestui.theme", "clove-colors.visualizer", "swipz.cover", "honestui.docs-calendar"], layout: "mosaic" },
        { type: "statement", factIds: ["lovesans.tested"] },
        P("swipz", "split", "swipz.phone-happy-hour", ["swipz.gestures"]),
        P("clove-colors", "lead", "clove-colors.system", ["clove-colors.contrast"]),
      ],
    };
  }
  if (q.has("tool", "developer", "ai", "agent", "design system")) {
    return {
      frame: frame("overview", "balanced", "tools-for-builders"),
      modules: [
        P("handwork", "lead", "handwork.desktop-review", ["handwork.purpose", "handwork.zig"]),
        P("honestui", "split", "honestui.docs-shaders", ["honestui.ownership", "honestui.agents"]),
        P("tokenizer", "compact", "tokenizer.compare", ["tokenizer.local"]),
      ],
    };
  }
  return {
    frame: frame("overview", "balanced", q.has("hire", "hiring", "product", "website") ? "design-and-build" : "selected-work", {
      accent: "blue",
      headline: "display",
      opening: "poster",
      mediaId: "honestui.cover",
    }),
    modules: [
      P("handwork", "split", "handwork.desktop-review", ["handwork.purpose", "handwork.zig"]),
      P("swipz", "split", "swipz.phone-details", ["swipz.role"]),
      { type: "figures", figureIds: ["swipz.restaurants", "tokenizer.compared", "lovesans.weights"] },
      { type: "index", projectIds: ["honestui", "clove-colors", "tokenizer", "lovesans"] },
      banner,
    ],
  };
}
