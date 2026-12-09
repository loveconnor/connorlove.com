import { CONTACT_EMAIL, mediaById, publishedProjects, SITE_URL, social, type Project } from "@/content/registry";

// Structured data (schema.org JSON-LD) so search engines and answer engines
// can state who Connor is and what he made without guessing. Every value
// comes from the same registry the pages render.

export const PERSON_ID = `${SITE_URL}/#person`;
export const SITE_ID = `${SITE_URL}/#website`;

const abs = (path: string) => (path.startsWith("http") ? path : `${SITE_URL}${path}`);

export const person = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: "Connor Love",
  url: SITE_URL,
  image: abs("/work/connor/portrait.webp"),
  jobTitle: "Designer and developer",
  description:
    "Designer and developer in Columbus, Ohio; a junior at The Ohio State University studying computer science and engineering.",
  email: `mailto:${CONTACT_EMAIL}`,
  address: { "@type": "PostalAddress", addressLocality: "Columbus", addressRegion: "OH", addressCountry: "US" },
  affiliation: { "@type": "CollegeOrUniversity", name: "The Ohio State University", url: "https://www.osu.edu" },
  knowsAbout: ["Interface design", "Front-end engineering", "Design systems", "Design tokens", "React", "Zig", "AI tools"],
  sameAs: social.map((s) => s.href),
};

export const website = {
  "@type": "WebSite",
  "@id": SITE_ID,
  url: SITE_URL,
  name: "Connor Love",
  description: "Portfolio of Connor Love, designer and developer.",
  inLanguage: "en-US",
  publisher: { "@id": PERSON_ID },
  author: { "@id": PERSON_ID },
};

export function projectNode(p: Project) {
  const cover = mediaById.get(p.coverId);
  const image = cover ? abs(cover.kind === "video" ? cover.poster! : cover.src) : undefined;
  return {
    "@type": "CreativeWork",
    "@id": `${SITE_URL}/projects/${p.id}#work`,
    name: p.title,
    url: `${SITE_URL}/projects/${p.id}`,
    description: p.summary,
    genre: p.kind,
    dateCreated: p.year,
    image,
    keywords: p.stack.join(", "),
    creator: { "@id": PERSON_ID },
    creativeWorkStatus: p.status,
    sameAs: p.links.filter((l) => l.href.startsWith("http")).map((l) => l.href),
  };
}

export function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(it.path) })),
  };
}

export const workList = {
  "@type": "ItemList",
  name: "Published projects by Connor Love",
  itemListElement: publishedProjects.map((p, i) => ({
    "@type": "ListItem",
    position: i + 1,
    url: `${SITE_URL}/projects/${p.id}`,
    name: p.title,
  })),
};

export function graph(...nodes: object[]) {
  return { "@context": "https://schema.org", "@graph": nodes };
}
