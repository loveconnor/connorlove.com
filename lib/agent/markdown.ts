import { STORY } from "@/content/about";
import {
  CONTACT_EMAIL,
  CONTENT_VERSION,
  contactActions,
  factsFor,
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
  "- [Writing](/writing.md)",
  "- [About](/about.md)",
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

function home(): AgentDoc {
  return doc("/", "Connor Love — Designer & developer", "Portfolio of Connor Love, a designer and developer in Columbus, Ohio.", [
    "# Connor Love",
    "",
    "> Designer and developer in Columbus, Ohio. A junior at The Ohio State University studying computer science and engineering. Interface design, front-end systems, design tokens, and tools for working with AI.",
    "",
    "For people, the home page composes itself around a question: ask about the work and a guide assembles a view from published projects. Every statement it can make is listed on these pages.",
    "",
    "## Selected work",
    "",
    ...publishedProjects.filter((p) => p.core).map(projectLine),
    "",
    "## Writing",
    "",
    ...essays.map((e) => `- [${e.title}](/writing/${e.slug}.md) (${e.date})`),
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
  const body = [`# ${p.title}`, "", `> ${p.summary}`, ""];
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
    `Essays about AI and the generation it is being tested on. Published on Thursdays at ${SUBSTACK_URL}.`,
    "",
    ...essays.map((e) => `- [${e.title}](/writing/${e.slug}.md) — ${e.date}, ${e.minutes} min. ${e.subtitle}`),
    "",
    ...nav(),
  ]);
}

function essay(e: Essay): AgentDoc {
  const body = [`# ${e.title}`, "", `*${e.subtitle}*`, "", `Published ${e.date} · ${e.words.toLocaleString("en-US")} words · [Original on Substack](${e.source})`, ""];
  for (const b of e.blocks) {
    if (b.kind === "h") body.push(`## ${b.text}`, "");
    else if (b.kind === "p") body.push(b.text, "");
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
    ...["lovesans", "clove-colors", "honestui"].flatMap((id) => {
      const p = getProject(id);
      return p ? [projectLine(p)] : [];
    }),
    "",
    ...contactLines(),
    ...nav(),
  ]);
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
  if (path === "/writing") return writing();
  if (path === "/about") return about();
  if (path === "/contact") return contact();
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
    "/writing",
    "/about",
    "/contact",
    ...publishedProjects.map((p) => `/projects/${p.id}`),
    ...essays.map((e) => `/writing/${e.slug}`),
  ];
}

/** A rough token estimate (about four characters a token for English). */
export const estimateTokens = (s: string) => Math.ceil(s.length / 4);
