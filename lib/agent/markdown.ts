import { experiments, series } from "@/content/experiments";
import { STORY } from "@/content/about";
import CONNOR_MD from "@/content/connor.md";
import {
  CONTACT_EMAIL,
  CONTENT_VERSION,
  contactActions,
  factsFor,
  figures,
  getProject,
  mediaById,
  publishedProjects,
  SITE_URL,
  social,
  type Project,
} from "@/content/registry";
import { essays, getEssay, SUBSTACK_URL, type Essay } from "@/lib/writing";

/*
  Every page of the site as an agent reads it: Markdown with a small front
  matter block. One generator serves three doors to the same text:

    the agent view     the robot button in the header
    /path.md           a Markdown twin of every page
    Accept: text/markdown on any page URL (content negotiation)

  Everything here comes from the same registry the pages render, so the two
  views cannot drift apart.
*/

export type AgentDoc = {
  /** The page's own path, e.g. /projects/honestui. */
  path: string;
  title: string;
  markdown: string;
};

const abs = (href: string) => (href.startsWith("/") ? SITE_URL + href : href);

function frontMatter(fields: Record<string, string>) {
  const esc = (v: string) => (/[:#"'\n]/.test(v) ? JSON.stringify(v) : v);
  return ["---", ...Object.entries(fields).map(([k, v]) => `${k}: ${esc(v)}`), "---", ""].join("\n");
}

function doc(path: string, title: string, description: string, body: string[]): AgentDoc {
  const head = frontMatter({
    title,
    url: SITE_URL + (path === "/" ? "" : path),
    description,
    author: "Connor Love",
    version: CONTENT_VERSION,
  });
  return { path, title, markdown: head + "\n" + body.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n" };
}

const nav = () => [
  "## Pages",
  "",
  "- [Home](/index.md)",
  "- [Work](/work.md)",
  "- [Experiments](/experiments.md)",
  "- [Writing](/writing.md)",
  "- [About](/about.md)",
  "- [Connor, in depth](/connor.md): work history, education, research, skills",
  "- [Contact](/contact.md)",
  "- [Everything in one file](/llms.txt)",
  "",
];

const contactLines = () => [
  "## Contact",
  "",
  `- Email: ${CONTACT_EMAIL}`,
  ...contactActions.filter((a) => a.id !== "email").map((a) => `- ${a.label}: ${a.href}`),
  ...social.map((s) => `- ${s.label}: ${s.href}`),
  "",
];

function projectLine(p: Project) {
  return `- [${p.title}](/projects/${p.id}.md) (${p.year}, ${p.kind}): ${p.summary}`;
}

// ─── Pages ────────────────────────────────────────────────────────────────

/**
 * A project in enough depth to stand on its own: an agent that reads only the
 * index should still be able to say what Connor built, what he did on it,
 * and what is notable, without following links.
 */
function projectBrief(p: Project, depth: "full" | "short") {
  // Skip facts the lines above already say: purpose, role, status, the stack, the key decision.
  const facts = factsFor(p.id).filter(
    (f) => !["purpose", "role", "status"].includes(f.kind) && f.axis !== "technology" && f.label !== p.decision.title,
  );
  const numbers = figures.filter((f) => f.projectId === p.id);
  const out = [
    `### [${p.title}](/projects/${p.id}.md)`,
    "",
    `${p.summary} ${p.year}, ${p.kind}.`,
    "",
    `- **Connor's role:** ${p.role}`,
    `- **Status:** ${p.status}`,
    `- **Stack:** ${p.stack.join(", ")}`,
    ...(numbers.length ? [`- **By the numbers:** ${numbers.map((n) => `${n.value} ${n.label}`).join("; ")}`] : []),
    ...(p.links.length ? [`- **Links:** ${p.links.map((l) => `[${l.label}](${abs(l.href)})`).join(", ")}`] : []),
    "",
  ];
  if (depth === "full") {
    out.push(...p.intro.slice(1).flatMap((x) => [x, ""]), `**Key decision: ${p.decision.title}.** ${p.decision.body}`, "");
    if (facts.length) out.push(...facts.map((f) => `- **${f.label}:** ${f.displayText}`), "");
  } else {
    out.push(...facts.slice(0, 3).map((f) => `- **${f.label}:** ${f.displayText}`), "");
  }
  return out;
}

function home(): AgentDoc {
  const profile = factsFor("profile").filter((f) => f.id !== "profile.contact");
  return doc("/", "Connor Love — Designer & developer", "Portfolio of Connor Love, a designer and developer in Columbus, Ohio: every project with his role, status, stack, and sourced facts.", [
    "# Connor Love",
    "",
    "> Designer and developer in Columbus, Ohio. A junior at The Ohio State University studying computer science and engineering. Interface design, front-end systems, design systems, and tools for working with AI.",
    "",
    "This file is the complete portfolio in one page: every published project with Connor's role, its status, its stack, and facts drawn from the case studies and the projects' own sites. Each project links to a longer case study.",
    "",
    // Many fetch tools condense a page before a model reads it. This section
    // carries the whole answer in a few sentences so condensing loses nothing.
    "## In brief",
    "",
    ...publishedProjects.map((p) => {
      const role = factsFor(p.id).find((f) => f.kind === "role")?.displayText ?? `Role: ${p.role}.`;
      return `- **${p.title}** (${p.kind}, ${p.year}): ${p.summary} ${role} Status: ${p.status}.`;
    }),
    `- **Writing:** ${essays.length} essays about AI and his generation.`,
    `- **Contact:** ${CONTACT_EMAIL}`,
    "",
    "## About",
    "",
    ...profile.map((f) => `- **${f.label}:** ${f.displayText}`),
    "",
    ...STORY.flatMap((x) => [x, ""]),
    "## Selected work",
    "",
    `${publishedProjects.filter((p) => p.core).length} flagship projects, then ${publishedProjects.filter((p) => !p.core).length} smaller tools Connor made for his own work. He designed and built all of them; Swipz is co-founded with two partners, with Connor leading the technology.`,
    "",
    ...publishedProjects.filter((p) => p.core).flatMap((p) => projectBrief(p, "full")),
    "## Also built",
    "",
    ...publishedProjects.filter((p) => !p.core).flatMap((p) => projectBrief(p, "short")),
    "## Writing",
    "",
    `Selected essays about AI and the generation it is being tested on.`,
    "",
    ...essays.map((e) => `- [${e.title}](/writing/${e.slug}.md) (${e.date}, ${e.minutes} min): ${e.subtitle}`),
    "",
    ...contactLines(),
    ...nav(),
  ]);
}

function work(): AgentDoc {
  const body = ["# Work", "", `${publishedProjects.length} published projects, newest first.`, ""];
  for (const p of publishedProjects) {
    body.push(
      `## [${p.title}](/projects/${p.id}.md)`,
      "",
      p.summary,
      "",
      `- Year: ${p.year}`,
      `- Kind: ${p.kind}`,
      `- Role: ${p.role}`,
      `- Status: ${p.status}`,
      `- Stack: ${p.stack.join(", ")}`,
      "",
    );
  }
  return doc("/work", "Work", "Every published project by Connor Love.", [...body, ...nav()]);
}

function project(p: Project): AgentDoc {
  const cover = mediaById.get(p.coverId);
  const body = [`# ${p.title}`, "", `> ${p.caseLead}`, ""];
  if (cover) body.push(`![${cover.alt}](${abs(cover.kind === "video" ? (cover.poster ?? cover.src) : cover.src)})`, "");
  body.push(
    "| | |",
    "| --- | --- |",
    `| Year | ${p.year} |`,
    `| Kind | ${p.kind} |`,
    `| Role | ${p.role} |`,
    `| Status | ${p.status} |`,
    `| Stack | ${p.stack.join(", ")} |`,
    "",
    ...p.intro.flatMap((x) => [x, ""]),
    `## ${p.decision.title}`,
    "",
    p.decision.body,
    "",
  );
  for (const s of p.sections) body.push(`## ${s.title}`, "", ...s.paragraphs.flatMap((x) => [x, ""]));
  const figures = p.gallery.map((id) => mediaById.get(id)).filter((m) => !!m);
  if (figures.length) {
    body.push("## Media", "");
    for (const m of figures) {
      body.push(`- ${m.kind === "video" ? "Video" : "Image"}: ${m.alt}${m.caption ? ` — ${m.caption}` : ""}${m.duration ? ` (${m.duration})` : ""}`);
      if (m.transcript?.length) body.push(...m.transcript.map((t) => `  - ${t}`));
    }
    body.push("");
  }
  const facts = factsFor(p.id);
  if (facts.length) {
    body.push("## Facts", "", ...facts.map((f) => `- **${f.label}:** ${f.displayText} [source](${abs(f.source.href)})`), "");
  }
  if (p.links.length) body.push("## Links", "", ...p.links.map((l) => `- [${l.label}](${abs(l.href)})`), "");
  return doc(`/projects/${p.id}`, p.title, p.summary, [...body, ...nav()]);
}

function writing(): AgentDoc {
  return doc("/writing", "Writing", "Essays by Connor Love about growing up alongside AI.", [
    "# Writing",
    "",
    `Essays about AI and the generation it is being tested on. More essays at ${SUBSTACK_URL}.`,
    "",
    ...essays.map((e) => `- [${e.title}](/writing/${e.slug}.md) — ${e.date}, ${e.minutes} min. ${e.subtitle}`),
    "",
    ...nav(),
  ]);
}

function essay(e: Essay): AgentDoc {
  const source = e.source ? ` · [Original on Substack](${e.source})` : "";
  const body = [`# ${e.title}`, "", `*${e.subtitle}*`, "", `Published ${e.date} · ${e.words.toLocaleString("en-US")} words${source}`, ""];
  for (const b of e.blocks) {
    if (b.kind === "h") body.push(`## ${b.text}`, "");
    else if (b.kind === "p") body.push(b.text, "");
    else if (b.kind === "list") body.push(b.items.map((item) => `- ${item}`).join("\n"), "");
    else body.push(b.paras.map((p) => `> ${p}`).join("\n>\n"), "");
  }
  return doc(`/writing/${e.slug}`, e.title, e.subtitle, [...body, ...nav()]);
}

function about(): AgentDoc {
  return doc("/about", "About", "About Connor Love.", [
    "# About",
    "",
    "> I learned to code by building things, and I still learn that way.",
    "",
    "- Designer and developer",
    "- Computer science and engineering at The Ohio State University, junior",
    "- Columbus, Ohio, United States",
    "",
    ...STORY.flatMap((x) => [x, ""]),
    "## The workbench",
    "",
    "A typeface, a color system, and a component library built for Connor's own work:",
    "",
    ...["ternive", "clove-colors", "honestui"].flatMap((id) => {
      const p = getProject(id);
      return p ? [projectLine(p)] : [];
    }),
    "",
    ...contactLines(),
    ...nav(),
  ]);
}

/** content/connor.md as written, minus the notes on how to edit it. */
function connor(): AgentDoc {
  const body = CONNOR_MD.replace(/\nThis file is the long version[\s\S]*?(?=\n## )/, "\n").replace(/^# .*\n/, "");
  return doc("/connor", "Connor Love, in depth", "Connor Love's work history, education, research, skills, and sourced facts.", ["# Connor Love, in depth", body.replace(/ \{#[a-z0-9.-]+\}/g, ""), ...contactLines(), ...nav()]);
}

function contact(): AgentDoc {
  return doc("/contact", "Contact", "How to reach Connor Love.", [
    "# Write to me.",
    "",
    "Email is best. Working with people anywhere, from Columbus, Ohio.",
    "",
    ...contactLines(),
    ...nav(),
  ]);
}

// ─── Lookup ───────────────────────────────────────────────────────────────

/** The Markdown for a page path, or null when the path has no page. */
export function agentDoc(pathname: string): AgentDoc | null {
  const path = pathname.replace(/\/+$/, "").replace(/\.md$/, "").replace(/^\/index$/, "") || "/";
  if (path === "/") return home();
  if (path === "/work") return work();
  if (path === "/experiments") {
    return doc(path, "Experiments", series, [
      "# Experiments", "", series, "",
      ...experiments.map(e => `- [${e.id} · ${e.title}](/experiments/${e.id}.md) — ${e.date}`),
      "", ...nav(),
    ]);
  }
  const study = experiments.find(e => path === `/experiments/${e.id}`);
  if (study) {
    return doc(path, study.title, study.question, [
      `# ${study.title}`, "", `Experiment ${study.id} · ${study.date}`, "",
      study.question, "", `[Try the experiment](${abs(path)}). ${study.instruction}`, "",
      ...study.notes.flatMap(({ title, body }) => [`## ${title}`, "", body, ""]),
      ...nav(),
    ]);
  }
  if (path === "/writing") return writing();
  if (path === "/about") return about();
  if (path === "/contact") return contact();
  if (path === "/connor") return connor();
  let m = path.match(/^\/projects\/([\w-]+)$/);
  if (m) {
    const p = getProject(m[1]);
    return p?.published ? project(p) : null;
  }
  m = path.match(/^\/writing\/([\w-]+)$/);
  if (m) {
    const e = getEssay(m[1]);
    return e ? essay(e) : null;
  }
  return null;
}

/** Every page with a Markdown twin, for prerendering. */
export function agentPaths(): string[] {
  return [
    "/",
    "/work",
    "/experiments",
    ...experiments.map(e => `/experiments/${e.id}`),
    "/writing",
    "/about",
    "/contact",
    "/connor",
    ...publishedProjects.map((p) => `/projects/${p.id}`),
    ...essays.map((e) => `/writing/${e.slug}`),
  ];
}

/** A rough token estimate (about four characters a token for English). */
export const estimateTokens = (s: string) => Math.ceil(s.length / 4);
