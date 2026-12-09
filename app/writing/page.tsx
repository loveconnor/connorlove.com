import type { Metadata } from "next";
import { EssayIndex } from "@/components/writing/essay-index";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbs, graph, PERSON_ID, SITE_ID } from "@/lib/seo/schema";
import { SITE_URL } from "@/content/registry";
import { essays, SUBSTACK_ABOUT, SUBSTACK_URL } from "@/lib/writing";

export const metadata: Metadata = {
  title: "Writing",
  description:
    "Essays by Connor Love about growing up alongside AI: learning, building software, and figuring out where a computer science student fits.",
  alternates: { canonical: "/writing", types: { "application/rss+xml": `${SUBSTACK_URL}/feed`, "text/markdown": "/writing.md" } },
};

export default function WritingPage() {
  const words = essays.reduce((n, e) => n + e.words, 0);
  const blog = {
    "@type": "Blog",
    "@id": `${SITE_URL}/writing#blog`,
    name: "Writing by Connor Love",
    url: `${SITE_URL}/writing`,
    description: SUBSTACK_ABOUT,
    isPartOf: { "@id": SITE_ID },
    author: { "@id": PERSON_ID },
    sameAs: SUBSTACK_URL,
    blogPost: essays.map((e) => ({
      "@type": "BlogPosting",
      headline: e.title,
      description: e.subtitle,
      url: `${SITE_URL}/writing/${e.slug}`,
      datePublished: e.date,
      author: { "@id": PERSON_ID },
    })),
  };
  return (
    <div className="wrap">
      <main id="main" className="canvas solo-page" tabIndex={-1}>
        <JsonLd data={graph(blog, breadcrumbs([{ name: "Home", path: "/" }, { name: "Writing", path: "/writing" }]))} />
        <header className="writing-mast">
          <h1 className="writing-h1">Writing</h1>
          <p className="writing-lede">{SUBSTACK_ABOUT}</p>
          <p className="writing-meta">
            <span>{essays.length} essays</span>
            <span aria-hidden="true">·</span>
            <span>{words.toLocaleString("en-US")} words</span>
            <span aria-hidden="true">·</span>
            <span>New every Thursday</span>
            <a className="essay-cta is-quiet" href={`${SUBSTACK_URL}/subscribe`} target="_blank" rel="noreferrer">
              Subscribe
            </a>
          </p>
        </header>
        <EssayIndex />
      </main>
    </div>
  );
}
