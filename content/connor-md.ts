import type { Fact, Figure } from "./registry";

/*
  Reads the Facts and Figures sections of content/connor.md. Every other part
  of that file is prose for people and agents and is ignored here.

    - **Label** {#id}: Text. [Source](https://url) [Another](https://url)
    - **Value** {#id}: what it counts (fact: fact-id)

  A line that does not match is an error, so a typo fails the build instead of
  silently dropping a fact.
*/

const FACT = /^- \*\*(.+?)\*\* \{#([a-z0-9.-]+)\}: (.+?) ((?:\[[^\]]+\]\([^)]+\) *)+)$/;
const FIGURE = /^- \*\*(.+?)\*\* \{#([a-z0-9.-]+)\}: (.+) \(fact: ([a-z0-9.-]+)\)$/;

function section(md: string, title: string): string[] {
  const start = md.indexOf(`\n## ${title}\n`);
  if (start < 0) return [];
  const rest = md.slice(start + title.length + 5);
  const end = rest.search(/\n## /);
  return (end < 0 ? rest : rest.slice(0, end)).split("\n").map((l) => l.trim()).filter((l) => l.startsWith("- "));
}

export function parseConnorMd(md: string, projectIds: string[]) {
  const owner = (id: string) => {
    const prefix = id.slice(0, id.indexOf("."));
    return projectIds.includes(prefix) ? prefix : "profile";
  };
  const facts: Fact[] = section(md, "Facts").map((line) => {
    const m = line.match(FACT);
    if (!m) throw new Error(`content/connor.md: cannot read fact line: ${line}`);
    const [, label, id, displayText, citations] = m;
    const [source, ...additionalSources] = Array.from(citations.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g), ([, label, href]) =>
      href === "#connor-provided-context" ? { label: "Connor’s notes", href: "/connor.md" } : { label, href },
    );
    const projectId = owner(id);
    return {
      id, projectId, label, displayText, source,
      kind: projectId === "profile" ? "profile" : "evidence",
      ...(additionalSources.length ? { additionalSources } : {}),
    };
  });
  const figures: Figure[] = section(md, "Figures").map((line) => {
    const m = line.match(FIGURE);
    if (!m) throw new Error(`content/connor.md: cannot read figure line: ${line}`);
    const [, value, id, label, factId] = m;
    return { id, projectId: owner(id), value, label, factId };
  });
  return { facts, figures };
}
