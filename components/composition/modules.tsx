"use client";

import { LoveSansSpecimen } from "@/components/case/lovesans";
import { CloveRamp } from "@/components/case/clove";
import Link from "next/link";
import Image from "next/image";
import type { Fact, Source } from "@/content/registry";
import type { ResolvedModule } from "@/lib/composition/types";
import { useCompose } from "@/components/portfolio/compose-provider";
import { Artifact, PlateImage, Recording } from "./media";
import { FiguresModule, GalleryModule, IndexModule, StatementModule } from "./blocks";
import { ProjectCover } from "@/components/portfolio/project-cover";
import { Disclosure } from "./disclosure";
import { CopyButton } from "./copy-button";

type H = "h2" | "h3";

export const Arrow = () => (
  <svg className="arrow" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
    <path d="M2 7h9.5M7.5 3 11.5 7l-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export function Sources({ facts }: { facts: Pick<Fact, "source" | "additionalSources">[] }) {
  const seen = new Map<string, Source>();
  for (const fact of facts) {
    for (const source of [fact.source, ...(fact.additionalSources ?? [])]) {
      if (!seen.has(source.href)) seen.set(source.href, source);
    }
  }
  const notes = seen.delete("/connor.md");
  if (!seen.size && !notes) return null;
  return (
    <p className="sources">
      {seen.size > 0 && <span>{seen.size === 1 ? "Source" : "Sources"}</span>}
      {[...seen.values()].map(({ href, label }) =>
        href.startsWith("/") ? (
          <Link key={href} href={href}>{label}</Link>
        ) : (
          <a key={href} href={href} target="_blank" rel="noreferrer">
            {label}<span aria-hidden="true">↗</span>
          </a>
        ),
      )}
      {notes && <span className="source-note">{seen.size ? "With notes from Connor" : "Provided by Connor"}</span>}
    </p>
  );
}

function FactList({ facts, labels = true }: { facts: Fact[]; labels?: boolean }) {
  return (
    <div className="p-facts">
      {facts.map((f) => (
        <p key={f.id} className="fact t-body">
          {labels && <span className="label">{f.label}</span>}
          {f.displayText}
        </p>
      ))}
    </div>
  );
}

function ProjectActions({ project }: { project: { id: string; title: string; href: string } }) {
  const { setContext, focusComposer, toggleCompare, compare } = useCompose();
  const selected = compare.some((p) => p.id === project.id);
  return (
    <div className="p-actions">
      <Link className="link" href={project.href}>
        View project <Arrow />
      </Link>
      <button
        type="button"
        className="q-btn is-muted"
        onClick={() => {
          setContext({ id: project.id, title: project.title });
          focusComposer();
        }}
      >
        Ask about this
      </button>
      <button
        type="button"
        className="q-btn is-muted"
        aria-pressed={selected}
        onClick={() => toggleCompare({ id: project.id, title: project.title })}
      >
        <span className="check" aria-hidden="true">
          {selected && (
            <svg width="10" height="10" viewBox="0 0 10 10">
              <path d="m2 5.2 2 2 4-4.4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </span>
        Compare
      </button>
    </div>
  );
}

// ─── project ─────────────────────────────────────────────────────────────

export function ProjectModule({
  m,
  h: Heading = "h2",
  priority,
  index = 0,
  continued = false,
  specimenOnly = false,
}: {
  m: Extract<ResolvedModule, { type: "project" }>;
  h?: H;
  priority?: boolean;
  index?: number;
  /** The project was already introduced above: no repeated byline or actions. */
  continued?: boolean;
  specimenOnly?: boolean;
}) {
  const ident = (
    <div className="p-ident">
      <Heading className="t-name" id={`${m.key}-title`}>
        {m.project.title}
      </Heading>
      {!continued && (
        <p className="meta t-caption muted">
          {m.project.kind} · {m.project.year}
        </p>
      )}
    </div>
  );
  const actions = continued ? null : <ProjectActions project={m.project} />;

  const interactive = !continued && (index === 0 || m.presentation !== "compact");
  const demo = interactive && (
    m.project.id === "lovesans" ? <LoveSansSpecimen inline /> :
    m.project.id === "clove-colors" ? <CloveRamp inline /> : null
  );

  if (specimenOnly) {
    return (
      <div className="p-lead">
        <div className="project-demo">{demo}</div>
        <div className="specimen-links">
          <Link className="link" href={m.project.href}>View project <Arrow /></Link>
          <Disclosure label="Details">
            <p className="t-caption muted">{m.project.kind} · {m.project.year}</p>
            <FactList facts={m.facts} labels={false} />
            <Sources facts={m.facts} />
          </Disclosure>
        </div>
      </div>
    );
  }

  if (!demo && m.presentation === "compact") {
    return (
      <div className="p-compact" data-bare={m.media ? undefined : ""}>
        {m.media && <Artifact media={m.media} variant="thumb" caption={false} />}
        <div className="p-text">
          {ident}
          <FactList facts={m.facts.slice(0, 1)} labels={false} />
        </div>
        <div className="p-actions !mt-0">
          <Link className="link" href={m.project.href} aria-label={`View ${m.project.title}`}>
            View <Arrow />
          </Link>
        </div>
      </div>
    );
  }

  if (!demo && m.presentation === "split") {
    return (
      <div className="p-split" data-flip={index % 2 === 1 ? "" : undefined}>
        <div className="p-media">
          {m.media &&
            (m.media.kind === "video" ? (
              <Recording media={m.media} />
            ) : (
              <Artifact media={m.media} sizes="(min-width: 1180px) 600px, 100vw" />
            ))}
        </div>
        <div className="p-text">
          {ident}
          <FactList facts={m.facts} />
          <Sources facts={m.facts} />
          {actions}
        </div>
      </div>
    );
  }

  if (!demo && m.presentation === "poster" && m.media) {
    // The work, wide, with its name set at display size beneath it.
    return (
      <div className="p-poster" data-lead="">
        <PlateImage media={m.media} sizes="(min-width: 1180px) 1060px, 100vw" priority={priority} className="poster-plate" />
        <div className="poster-body">
          <div className="poster-ident">
            <Heading className="poster-name" id={`${m.key}-title`}>
              {m.project.title}
            </Heading>
            {!continued && (
              <p className="meta t-caption muted">
                {m.project.kind} · {m.project.year}
              </p>
            )}
          </div>
          <div>
            <FactList facts={m.facts} />
            <Sources facts={m.facts} />
            {actions}
          </div>
        </div>
      </div>
    );
  }

  // Live demos, lead projects and recordings
  return (
    <div className="p-lead" data-lead="">
      {demo ? <div className="project-demo">{demo}</div> : m.media &&
        (m.media.kind === "video" ? (
          <Recording media={m.media} priority={priority} />
        ) : (
          <Artifact media={m.media} priority={priority} />
        ))}
      <div className="p-body">
        {ident}
        <div>
          <FactList facts={m.facts} />
          <Sources facts={m.facts} />
          {actions}
        </div>
      </div>
    </div>
  );
}

// ─── comparison ──────────────────────────────────────────────────────────

export function ComparisonModule({ m }: { m: Extract<ResolvedModule, { type: "comparison" }> }) {
  const [a, b] = m.projects;
  const all = m.rows.flatMap((r) => r.values);
  return (
    <div>
      <div className="cmp">
        {m.projects.map((p, i) => (
          <div key={p.id} className="cmp-head">
            {p.id === "lovesans" ? (
              <Link className="comparison-cover" href={p.href} aria-label="LoveSans 300 — 700">
                <ProjectCover id={p.id} />
              </Link>
            ) : m.media[i] && <Artifact media={m.media[i]} sizes="(min-width: 1180px) 516px, 100vw" caption={false} />}
            <div>
              <h2 className="t-name">{p.title}</h2>
              <p className="t-caption muted">
                {p.kind} · {p.year}
              </p>
            </div>
          </div>
        ))}
      </div>
      <div className="cmp-rows" role="table" aria-label={`${a.title} and ${b.title} compared`}>
        <div role="rowgroup">
          {m.rows.map((r) => (
            <div key={r.axis} className="cmp-row" role="row">
              <div className="axis" role="rowheader">
                {r.label}
              </div>
              {r.values.map((v, i) => (
                <div key={i} className="cmp-cell t-body" role="cell">
                  <span className="who">{m.projects[i].title}</span>
                  {v.displayText}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap gap-x-8 items-center mt-2">
        <Link className="link" href={a.href}>
          {a.title} <Arrow />
        </Link>
        <Link className="link" href={b.href}>
          {b.title} <Arrow />
        </Link>
      </div>
      <Sources facts={all} />
    </div>
  );
}

// ─── evidence ────────────────────────────────────────────────────────────

export function EvidenceModule({ m, h: Heading = "h2" }: { m: Extract<ResolvedModule, { type: "evidence" }>; h?: H }) {
  return (
    <div className="ev" data-layout={m.layout}>
      <div>
        <Heading className="t-name">{m.project.title}</Heading>
        <p className="t-caption muted">In detail</p>
      </div>
      <div>
        <ul className="ev-list" data-layout={m.layout}>
          {m.facts.map((f) => (
            <li key={f.id} className="ev-item fact t-body">
              <span className="label">{f.label}</span>
              {f.displayText}
            </li>
          ))}
        </ul>
        <Sources facts={m.facts} />
      </div>
    </div>
  );
}

// ─── answer ──────────────────────────────────────────────────────────────

/** Facts that are about Connor himself, so his portrait belongs beside them. */
const PERSONAL = new Set(["profile.location", "profile.education", "profile.background", "profile.focus"]);

export function AnswerModule({
  m,
  h: Heading = "h2",
  pageHeading,
}: {
  m: Extract<ResolvedModule, { type: "answer" }>;
  h?: H;
  pageHeading?: string;
}) {
  // The page's own heading already says it: do not say it twice.
  const repeat = pageHeading?.trim().toLowerCase() === m.heading.trim().toLowerCase();
  const portrait = m.facts.some((f) => PERSONAL.has(f.id));
  const [lead, ...rest] = m.facts;
  return (
    <div className="answer" data-bare={repeat ? "" : undefined}>
      {repeat ? <Heading className="sr-only">{m.heading}</Heading> : <Heading className="t-h2 ans-title">{m.heading}</Heading>}
      <div className="ans-body" data-portrait={portrait ? "" : undefined}>
        <div className="ans-text">
          {/* The first fact is the answer; it is set as a statement. */}
          <p className="ans-lead">{lead.displayText}</p>
          {rest.length > 0 && (
            <dl className="ans-grid">
              {rest.map((f) => (
                <div key={f.id}>
                  <dt>{f.label}</dt>
                  <dd>{f.displayText}</dd>
                </div>
              ))}
            </dl>
          )}
          <Sources facts={m.facts} />
        </div>
        {portrait && (
          <figure className="ans-portrait">
            <Image src="/work/connor/portrait.webp" alt="Connor Love" width={840} height={1050} sizes="(min-width: 900px) 300px, 60vw" />
          </figure>
        )}
      </div>
    </div>
  );
}

// ─── contact ─────────────────────────────────────────────────────────────

export function ContactModule({ m, h: Heading = "h2" }: { m: Extract<ResolvedModule, { type: "contact" }>; h?: H }) {
  const email = m.actions.find((a) => a.id === "email");
  if (m.variant === "banner") {
    return (
      <div className="cta">
        <Heading className="cta-line">
          Have something in mind? <span className="cta-soft">Talk with Connor.</span>
        </Heading>
        <div className="cta-actions">
          {m.actions.map((a, i) => (
            <a
              key={a.id}
              className="cta-btn"
              data-variant={i === 0 ? "primary" : "outline"}
              href={a.href}
              {...(a.id === "schedule" ? { target: "_blank", rel: "noreferrer" } : {})}
            >
              {a.label} <Arrow />
            </a>
          ))}
          {email && <CopyButton value={email.detail} label="Copy email" className="cta-btn" />}
        </div>
      </div>
    );
  }
  return (
    <div className="closing">
      <div>
        <Heading className="t-name">Talk with Connor</Heading>
        <p className="t-caption muted">By email, or a booked conversation.</p>
      </div>
      <div className="closing-actions">
        {m.actions.map((a) => (
          <a
            key={a.id}
            className="link"
            href={a.href}
            {...(a.id === "schedule" ? { target: "_blank", rel: "noreferrer" } : {})}
          >
            {a.label} <Arrow />
          </a>
        ))}
        {email && <CopyButton value={email.detail} label="Copy email" />}
      </div>
    </div>
  );
}

// ─── unknown ─────────────────────────────────────────────────────────────

export function UnknownModule({ m, h: Heading = "h2" }: { m: Extract<ResolvedModule, { type: "unknown" }>; h?: H }) {
  return (
    <div className="unknown">
      <Heading className="t-ui">{m.title}</Heading>
      <p className="t-body mt-1">{m.text}</p>
      <div className="q-row">
        <Link className="link" href="/work">
          Browse work <Arrow />
        </Link>
        <Link className="link" href="/contact">
          Contact <Arrow />
        </Link>
      </div>
    </div>
  );
}

export function ModuleView({
  m,
  index,
  priority,
  pageHeading,
  continued,
  specimenOnly,
}: {
  m: ResolvedModule;
  index: number;
  priority?: boolean;
  pageHeading?: string;
  continued?: boolean;
  specimenOnly?: boolean;
}) {
  switch (m.type) {
    case "project":
      return <ProjectModule m={m} index={index} priority={priority} continued={continued} specimenOnly={specimenOnly} />;
    case "comparison":
      return <ComparisonModule m={m} />;
    case "evidence":
      return <EvidenceModule m={m} />;
    case "answer":
      return <AnswerModule m={m} pageHeading={pageHeading} />;
    case "contact":
      return <ContactModule m={m} />;
    case "unknown":
      return <UnknownModule m={m} />;
    case "gallery":
      return <GalleryModule m={m} />;
    case "statement":
      return <StatementModule m={m} />;
    case "figures":
      return <FiguresModule m={m} />;
    case "index":
      return <IndexModule m={m} />;
  }
}
