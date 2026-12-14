import { experiments } from "@/content/experiments";
import type { MetadataRoute } from "next";
import { CONTENT_VERSION, publishedProjects, SITE_URL } from "@/content/registry";
import { essays } from "@/lib/writing";

// The registry version starts with the date its content last changed.
const lastModified = new Date(CONTENT_VERSION.slice(0, 10));

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, lastModified, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/work`, lastModified, changeFrequency: "monthly", priority: 0.9 },
    ...publishedProjects.map((p) => ({ url: `${SITE_URL}/projects/${p.id}`, lastModified, changeFrequency: "monthly" as const, priority: 0.8 })),
    { url: `${SITE_URL}/experiments`, changeFrequency: "weekly", priority: 0.8 },
    ...experiments.map(e => ({ url: `${SITE_URL}/experiments/${e.id}`, lastModified: new Date(e.date), changeFrequency: "yearly" as const, priority: 0.7 })),
    { url: `${SITE_URL}/writing`, lastModified: new Date(essays[0].date), changeFrequency: "weekly", priority: 0.8 },
    ...essays.map((e) => ({ url: `${SITE_URL}/writing/${e.slug}`, lastModified: new Date(e.date), changeFrequency: "yearly" as const, priority: 0.7 })),
    { url: `${SITE_URL}/about`, lastModified, changeFrequency: "yearly", priority: 0.6 },
    { url: `${SITE_URL}/contact`, lastModified, changeFrequency: "yearly", priority: 0.6 },
  ];
}
