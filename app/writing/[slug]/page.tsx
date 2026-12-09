import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbs, graph, PERSON_ID, SITE_ID } from "@/lib/seo/schema";
import { SITE_URL } from "@/content/registry";
import { Prose } from "@/components/writing/prose";
import { CopyButton } from "@/components/composition/copy-button";
import { Contents, ReadingProgress } from "@/components/writing/reading";
import { essays, formatDate, getEssay, issueOf, plain, SUBSTACK_URL } from "@/lib/writing";

export function generateStaticParams() {
  return essays.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: PageProps<"/writing/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const e = getEssay(slug);
  if (!e) return {};
  return {
    title: e.title,
    description: e.subtitle,
    alternates: { canonical: `/writing/${e.slug}`, types: { "text/markdown": `/writing/${e.slug}.md` } },
    authors: [{ name: "Connor Love", url: SITE_URL }],
    openGraph: {
      title: e.title,
      description: e.subtitle,
      url: `${SITE_URL}/writing/${e.slug}`,
      type: "article",
      publishedTime: e.date,
      authors: ["Connor Love"],
    },
    twitter: { card: "summary_large_image", title: e.title, description: e.subtitle },
  };
}

export default function EssayPage({ params }: PageProps<"/writing/[slug]">) {
  return (
    <Suspense fallback={<div className="wrap layout" />}>
      <Essay params={params} />
    </Suspense>
  );
}

async function Essay({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const e = getEssay(slug);
  if (!e) notFound();
  const i = essays.indexOf(e);
  const newer = essays[i - 1];
  const older = essays[i + 1];
  const url = `${SITE_URL}/writing/${e.slug}`;
  const first = e.blocks.find((b) => b.kind === "p");
  return (
    <div className="wrap layout essay">
      <ReadingProgress />
      <aside className="margin" aria-label="Essay">
        <Link href="/writing" className="link is-muted !min-h-0 essay-back">
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <path d="M12 7H2.5M6.5 3 2.5 7l4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          All writing
        </Link>
        <div className="issue-card">
          <p className="issue-row">
            <span className="issue-no">No. {String(issueOf(e)).padStart(2, "0")}</span>
            <time className="issue-date" dateTime={e.date}>
              {formatDate(e.date, "short")}
            </time>
          </p>
          <p className="issue-stats">
            <span>{e.minutes} min</span>
            <span aria-hidden="true">·</span>
            <span>{e.words.toLocaleString("en-US")} words</span>
          </p>
        </div>
        <Contents items={e.headings} />
        <div className="essay-share">
          <CopyButton value={url} label="Copy link" className="essay-cta is-quiet" />
          <a className="essay-cta is-quiet" href={e.source} target="_blank" rel="noreferrer">
            Substack ↗
          </a>
        </div>
      </aside>
      <main id="main" className="canvas" tabIndex={-1}>
        <JsonLd
          data={graph(
            {
              "@type": "BlogPosting",
              "@id": `${url}#article`,
              headline: e.title,
              alternativeHeadline: e.subtitle,
              description: e.subtitle,
              url,
              mainEntityOfPage: url,
              datePublished: e.date,
              wordCount: e.words,
              timeRequired: `PT${e.minutes}M`,
              inLanguage: "en-US",
              author: { "@id": PERSON_ID },
              publisher: { "@id": PERSON_ID },
              isPartOf: [{ "@id": SITE_ID }, { "@id": `${SITE_URL}/writing#blog` }],
              sameAs: e.source,
              abstract: first && first.kind === "p" ? plain(first.text) : undefined,
            },
            breadcrumbs([
              { name: "Home", path: "/" },
              { name: "Writing", path: "/writing" },
              { name: e.title, path: `/writing/${e.slug}` },
            ]),
          )}
        />
        <article>
          <header className="essay-head">
            <p className="essay-kicker">
              <span>No. {String(issueOf(e)).padStart(2, "0")}</span>
              <span aria-hidden="true">·</span>
              <time dateTime={e.date}>{formatDate(e.date)}</time>
              <span aria-hidden="true">·</span>
              <span>{e.minutes} min</span>
            </p>
            <h1 className="essay-h1">{e.title}</h1>
            {e.subtitle && <p className="essay-dek">{e.subtitle}</p>}
          </header>
          <Prose blocks={e.blocks} />
          <footer className="essay-end">
            <div className="essay-sign">
              <Image className="essay-avatar" src="/work/connor/avatar.webp" alt="" width={52} height={52} />
              <div>
                <p className="essay-by">Written by Connor Love</p>
                <p className="essay-bio">
                  Computer science and engineering at Ohio State. This essay was{" "}
                  <a href={e.source} target="_blank" rel="noreferrer">
                    first published on Substack
                  </a>
                  , where new ones arrive every Thursday.
                </p>
              </div>
            </div>
            <div className="essay-end-actions">
              <a className="essay-cta" href={`${SUBSTACK_URL}/subscribe`} target="_blank" rel="noreferrer">
                Subscribe on Substack
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                  <path d="M3.5 8.5l5-5M4.5 3.5h4v4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
              <Link className="essay-cta is-quiet" href="/writing">
                All writing
              </Link>
            </div>
          </footer>
        </article>
        {(newer || older) && (
          <nav className="essay-pager" aria-label="More writing">
            {older && (
              <Link href={`/writing/${older.slug}`} className="pager-card">
                <span className="pager-dir">← Earlier · No. {String(issueOf(older)).padStart(2, "0")}</span>
                <span className="pager-title">{older.title}</span>
              </Link>
            )}
            {newer && (
              <Link href={`/writing/${newer.slug}`} className="pager-card pager-next">
                <span className="pager-dir">Next · No. {String(issueOf(newer)).padStart(2, "0")} →</span>
                <span className="pager-title">{newer.title}</span>
              </Link>
            )}
          </nav>
        )}
      </main>
    </div>
  );
}
