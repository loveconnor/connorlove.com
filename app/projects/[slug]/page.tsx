import "./opening.css";
import type { Metadata } from "next";
import Link from "next/link";
import type { Media } from "@/content/registry";
import { notFound } from "next/navigation";
import { Artifact, Recording } from "@/components/composition/media";
import { TerniveStudy } from "@/components/case/ternive-study";
import { SIGNATURES } from "@/components/case/signature";
import { AskAboutProject } from "@/components/portfolio/ask-about-project";
import { factsFor, getProject, mediaById, publishedProjects, SITE_URL } from "@/content/registry";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbs, graph, projectNode, SITE_ID } from "@/lib/seo/schema";

export function generateStaticParams() {
  return publishedProjects.map((p) => ({ slug: p.id }));
}

function ogImage(id: string) {
  const m = mediaById.get(id)!;
  return m.kind === "video"
    ? { url: m.poster!, width: m.width, height: m.height, alt: m.alt }
    : { url: m.src, width: m.width, height: m.height, alt: m.alt };
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  return {
    title: p.title,
    description: p.summary,
    alternates: { canonical: `/projects/${p.id}`, types: { "text/markdown": `/projects/${p.id}.md` } },
    openGraph: {
      title: `${p.title} — Connor Love`,
      description: p.summary,
      url: `${SITE_URL}/projects/${p.id}`,
      type: "article",
      images: [ogImage(p.coverId)],
    },
    twitter: { card: "summary_large_image", title: `${p.title} — Connor Love`, description: p.summary, images: [ogImage(p.coverId).url] },
  };
}

/** Chapter numbers, drawn in each project's own idiom. */
function marker(id: string, n: number) {
  const nn = String(n).padStart(2, "0");
  switch (id) {
    case "honestui":
      return `<${nn} />`;
    case "handwork":
      return `› ${nn}`;
    case "tokenizer":
      return `0x${nn}`;
    case "clove-colors":
      return nn;
    case "swipz":
      return nn;
    default:
      return nn;
  }
}

/** Wide shots pair up (an odd one leads at full width), phone screens pair
 *  side by side, and recordings take the full row. */
function galleryLayout(items: Media[]) {
  const wide = items.filter((m) => m.kind === "image" && m.width >= m.height);
  const tall = items.filter((m) => m.kind === "image" && m.height > m.width);
  const video = items.filter((m) => m.kind === "video");
  return [
    ...wide.map((m, i) => ({ m, wide: wide.length % 2 === 1 && i === 0 })),
    ...tall.map((m) => ({ m, wide: false })),
    ...video.map((m) => ({ m, wide: true })),
  ];
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();
  const lead = mediaById.get(p.caseLeadId ?? p.coverId)!;
  const gallery = p.gallery.map((id) => mediaById.get(id)!).filter(Boolean);
  const facts = factsFor(p.id);
  const i = publishedProjects.findIndex((x) => x.id === p.id);
  const next = publishedProjects[(i + 1) % publishedProjects.length];
  const sig = SIGNATURES[p.id];

  return (
    <div className="wrap layout case" data-project={p.id}>
      <aside className="margin" aria-label="Project">
        <Link href="/work" className="link is-muted !min-h-9">
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <path d="M12 7H2.5M6.5 3 2.5 7l4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          All work
        </Link>
        <p className="m-label mt-8">{p.kind}</p>
        <p className="m-question">{p.year}</p>
        <div className="m-actions">
          <AskAboutProject id={p.id} title={p.title} />
        </div>
      </aside>

      <main id="main" className="canvas" tabIndex={-1}>
        <JsonLd data={graph({ "@type": "WebPage", name: `${p.title} case study`, url: `${SITE_URL}/projects/${p.id}`, isPartOf: { "@id": SITE_ID }, mainEntity: { "@id": `${SITE_URL}/projects/${p.id}#work` } }, projectNode(p), breadcrumbs([{ name: "Home", path: "/" }, { name: "Work", path: "/work" }, { name: p.title, path: `/projects/${p.id}` }]))} />
        <div className="case-opening">
          <header className="page-head">
            <div>
              <p className="case-eyebrow">{p.kind} · {p.year}</p>
              <h1 className="t-h1 case-title">{p.title}</h1>
            </div>
            <p className="lede t-body">{p.caseLead}</p>
          </header>

          {sig && (
            <section className="section sig" data-lead="" aria-labelledby="try-it">
              <div className="sig-head">
                <h2 id="try-it" className="t-h2">{sig.title}</h2>
                <p className="t-body muted measure">{sig.note}</p>
              </div>
              <sig.Piece />
            </section>
          )}
        </div>

        <section className="section cs-overview" aria-labelledby="overview">
          <h2 id="overview" className="sr-only">
            Overview
          </h2>
          <div className="grid gap-5 measure">
            <p className="cs-lede">{p.intro[0]}</p>
            {p.intro.slice(1).map((t) => (
              <p key={t} className="t-body muted">
                {t}
              </p>
            ))}
          </div>
          <dl className="cs-spec">
            <div className="cs-row">
              <dt>Role</dt>
              <dd>{p.role}</dd>
            </div>
            <div className="cs-row">
              <dt>Status</dt>
              <dd>{p.status}</dd>
            </div>
            <div className="cs-row">
              <dt>{p.id === "ternive" ? "Weights" : "Built with"}</dt>
              <dd>
                <ul className="cs-stack">
                  {p.stack.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </dd>
            </div>
            {p.links.length > 0 && (
              <div className="cs-row">
                <dt>Links</dt>
                <dd className="cs-links">
                  {p.links.map((l) => (
                    <a key={l.href} href={l.href} target="_blank" rel="noreferrer">
                      {l.label}
                      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                        <path d="M3.5 8.5l5-5M4.5 3.5h4v4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </a>
                  ))}
                </dd>
              </div>
            )}
          </dl>
        </section>

        {p.id === "ternive" ? <TerniveStudy project={p} /> : (
          <>
            <section className="section cs-decision" aria-labelledby="decision">
              <h2 className="vh" id="decision">
                The decision
              </h2>
              <blockquote>
                <p className="cs-quote">{p.decision.title}</p>
              </blockquote>
              <p className="cs-decision-body">{p.decision.body}</p>
            </section>

            {p.sections.length > 0 && (
              <ol className="section cs-chapters" aria-label="Chapters">
                {p.sections.map((s, n) => (
                  <li key={s.title} className="cs-chapter" style={{ "--n": n } as React.CSSProperties}>
                    <span className="cs-mark" aria-hidden="true">
                      {marker(p.id, n + 1)}
                    </span>
                    <div className="grid gap-4 measure">
                      <h2 className="cs-chapter-title">{s.title}</h2>
                      {s.paragraphs.map((t) => (
                        <p key={t} className="t-body">
                          {t}
                        </p>
                      ))}
                    </div>
                  </li>
                ))}
              </ol>
            )}

            <div className="mt-12">
              {lead.kind === "video" ? <Recording media={lead} /> : <Artifact media={lead} />}
            </div>

            {gallery.length > 0 && (
              <section className="section" aria-label="Images">
                <div className="gallery">
                  {galleryLayout(gallery).map(({ m, wide }) =>
                    m.kind === "video" ? (
                      <div key={m.id} className="g-wide">
                        <Recording media={m} />
                      </div>
                    ) : (
                      <div key={m.id} className={wide ? "g-wide" : undefined}>
                        <Artifact media={m} sizes={wide ? "(min-width: 1180px) 1056px, 100vw" : "(min-width: 1180px) 520px, (min-width: 768px) 50vw, 100vw"} />
                      </div>
                    ),
                  )}
                </div>
              </section>
            )}
          </>
        )}

        <section className="section cs-facts" aria-labelledby="evidence">
          <details>
            <summary>
              <h2 id="evidence" className="t-h2">
                Facts and sources <span>{facts.length}</span>
              </h2>
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="m5 8 5 5 5-5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </summary>
            <ol className="cs-fact-grid mt-6">
              {facts.map((f, k) => {
                const here = f.source.href === `/projects/${p.id}`;
                return (
                  <li key={f.id} className="cs-fact" style={{ "--k": k } as React.CSSProperties}>
                    <span className="cs-fact-label">{f.label}</span>
                    <p>{f.displayText}</p>
                    <span className="cs-src">
                      {f.source.href === "/connor.md" ? (
                        "Provided by Connor"
                      ) : here ? (
                        "From this page"
                      ) : f.source.href.startsWith("/") ? (
                        <Link href={f.source.href}>{f.source.label}</Link>
                      ) : (
                        <a href={f.source.href} target="_blank" rel="noreferrer">
                          {f.source.label} ↗
                        </a>
                      )}
                    </span>
                  </li>
                );
              })}
            </ol>
          </details>
        </section>

        <section className="section section-break" aria-label="Next project">
          <div className="section-head !mb-0 !border-b-0 border-t border-[var(--rule)] pt-6">
            <span className="t-caption muted">Next project</span>
          </div>
          <Link href={`/projects/${next.id}`} className="group grid gap-1">
            <span className="t-h1 transition-colors group-hover:text-[var(--muted)]">{next.title}</span>
            <span className="t-body muted">{next.summary}</span>
          </Link>
          <div className="mt-6 min-[1180px]:hidden">
            <AskAboutProject id={p.id} title={p.title} />
          </div>
        </section>
      </main>
    </div>
  );
}
