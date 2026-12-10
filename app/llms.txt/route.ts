import { CONTACT_EMAIL, factsFor, publishedProjects, SITE_URL, social } from "@/content/registry";
import { essays } from "@/lib/writing";

// Generated from the same registry the guide selects from.
export function GET() {
  const lines = [
    "# Connor Love",
    "",
    "> Designer and developer in Columbus, Ohio; a junior at The Ohio State University studying computer science and engineering. Every statement below is published on this site.",
    "",
    "## About",
    "",
    "- Name: Connor Love",
    "- Role: Designer and developer (interface design, front-end systems, design tokens, tools for working with AI)",
    "- Education: The Ohio State University, computer science and engineering, junior",
    "- Location: Columbus, Ohio, United States",
    `- More: ${SITE_URL}/about and ${SITE_URL}/connor.md`,
    "",
    ...factsFor("profile").map((f) => `- ${f.label}: ${f.displayText} (${f.source.href})`),
    "",
    "## Pages",
    "",
    `- [Home](${SITE_URL}/): ask a question and the page composes itself from published work`,
    `- [Work](${SITE_URL}/work): every published project`,
    `- [Writing](${SITE_URL}/writing): essays about growing up alongside AI`,
    `- [About](${SITE_URL}/about)`,
    `- [Contact](${SITE_URL}/contact)`,
    "",
    "## Projects",
    "",
  ];
  for (const p of publishedProjects) {
    lines.push(`### [${p.title}](${SITE_URL}/projects/${p.id})`, "", p.summary, "");
    for (const f of factsFor(p.id)) lines.push(`- ${f.label}: ${f.displayText}`);
    lines.push("");
  }
  lines.push("## Writing", "");
  for (const e of essays) lines.push(`- [${e.title}](${SITE_URL}/writing/${e.slug}) (${e.date}): ${e.subtitle}`);
  lines.push("");
  lines.push("## Contact", "", `- Email: ${CONTACT_EMAIL}`, "- Book a conversation: https://cal.com/loveconnor", "");
  lines.push("## Elsewhere", "", ...social.map((x) => `- ${x.label}: ${x.href}`), "");
  return new Response(lines.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
