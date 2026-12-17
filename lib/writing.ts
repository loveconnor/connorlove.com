import fs from "node:fs";
import path from "node:path";

// Essays, kept as Markdown in content/writing. Substack links are optional.
// The files are read once, at
// module scope, so every page that uses them prerenders.

export type Block =
  | { kind: "h"; text: string; id: string }
  | { kind: "p"; text: string }
  | { kind: "list"; items: string[] }
  | { kind: "quote"; paras: string[] };

export type Essay = {
  slug: string;
  title: string;
  subtitle: string;
  date: string; // YYYY-MM-DD
  source?: string;
  blocks: Block[];
  words: number;
  minutes: number;
  headings: { id: string; text: string }[];
  /** The opening words, as plain text: what a first page would show. */
  excerpt: string;
};

export const SUBSTACK_URL = "https://loveconnor.substack.com";
export const SUBSTACK_ABOUT =
  "I’m a computer science student at Ohio State who builds software every day, mostly alongside AI. I write about what that’s actually like: learning, building, and figuring out where I fit.";

const DIR = path.join(process.cwd(), "content", "writing");

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’'"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Strips inline Markdown for plain-text uses: word counts, descriptions. */
export const plain = (s: string) =>
  s.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*?([^*]+)\*\*?/g, "$1");

function parse(slug: string, raw: string): Essay {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) throw new Error(`content/writing/${slug}.md has no front matter`);
  const meta: Record<string, string> = {};
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  const blocks: Block[] = [];
  const seen = new Set<string>();
  for (const chunk of raw.slice(m[0].length).split(/\n{2,}/)) {
    const t = chunk.trim();
    if (!t) continue;
    if (t.startsWith("## ")) {
      const text = t.slice(3).trim();
      let id = slugify(plain(text));
      while (seen.has(id)) id += "-2";
      seen.add(id);
      blocks.push({ kind: "h", text, id });
    } else if (t.startsWith("- ")) {
      blocks.push({ kind: "list", items: t.slice(2).split(/\n- /) });
    } else if (t.startsWith(">")) {
      const paras = t
        .split("\n")
        .map((l) => l.replace(/^>\s?/, ""))
        .join("\n")
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean);
      blocks.push({ kind: "quote", paras });
    } else {
      blocks.push({ kind: "p", text: t });
    }
  }
  const words = blocks
    .flatMap((b) => (b.kind === "quote" ? b.paras : b.kind === "list" ? b.items : [b.text]))
    .join(" ")
    .split(/\s+/).length;
  return {
    slug,
    title: meta.title,
    subtitle: meta.subtitle ?? "",
    date: meta.date,
    source: meta.source,
    blocks,
    words,
    minutes: Math.max(1, Math.round(words / 230)),
    excerpt: plain(
      blocks
        .flatMap((b) => (b.kind === "p" ? [b.text] : []))
        .join(" ")
        .split(/\s+/)
        .slice(0, 120)
        .join(" "),
    ),
    headings: blocks.flatMap((b) => (b.kind === "h" ? [{ id: b.id, text: plain(b.text) }] : [])),
  };
}

/** Newest first. */
export const essays: Essay[] = fs
  .readdirSync(DIR)
  .filter((f) => f.endsWith(".md"))
  .map((f) => parse(f.slice(0, -3), fs.readFileSync(path.join(DIR, f), "utf8")))
  .sort((a, b) => b.date.localeCompare(a.date));

export const getEssay = (slug: string) => essays.find((e) => e.slug === slug);

/** Issue number, oldest = 1. */
export const issueOf = (e: Essay) => essays.length - essays.indexOf(e);

export const formatDate = (d: string, style: "long" | "short" = "long") =>
  new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", {
    month: style === "long" ? "long" : "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
