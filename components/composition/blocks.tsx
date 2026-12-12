"use client";

import * as React from "react";
import Link from "next/link";
import type { ResolvedModule } from "@/lib/composition/types";
import { PlateImage } from "./media";
import { Arrow, Sources } from "./modules";

// The newer page components the guide composes with. Every word and picture
// comes from the resolved catalog; each component only decides arrangement.

type M<T extends ResolvedModule["type"]> = Extract<ResolvedModule, { type: T }>;

// ─── gallery ─────────────────────────────────────────────────────────────

export function GalleryModule({ m }: { m: M<"gallery"> }) {
  const sizes =
    m.layout === "strip" ? "(min-width: 900px) 460px, 80vw" : m.layout === "pair" ? "(min-width: 900px) 520px, 100vw" : "(min-width: 900px) 700px, 100vw";
  return (
    <div className="gal" data-layout={m.layout} data-count={m.items.length}>
      {m.items.map((md, i) => (
        <figure key={md.id} className="gal-cell">
          <PlateImage media={md} sizes={sizes} priority={i === 0} />
          {m.layout !== "mosaic" && <figcaption className="caption">{md.caption}</figcaption>}
        </figure>
      ))}
    </div>
  );
}

// ─── statement ───────────────────────────────────────────────────────────

export function StatementModule({ m }: { m: M<"statement"> }) {
  return (
    <figure className="stmt" data-tone={m.tone}>
      <blockquote className="stmt-text">
        <p>{m.fact.displayText}</p>
      </blockquote>
      <figcaption className="stmt-by">
        <span className="stmt-rule" aria-hidden="true" />
        {m.project ? (
          <Link href={m.project.href}>
            {m.project.title}
            <span className="muted"> · {m.fact.label}</span>
          </Link>
        ) : m.fact.source.href === "/connor.md" ? (
          <span>Connor Love<span className="muted"> · {m.fact.label}</span></span>
        ) : (
          <Link href={m.fact.source.href}>
            Connor Love<span className="muted"> · {m.fact.label}</span>
          </Link>
        )}
      </figcaption>
    </figure>
  );
}

// ─── figures ─────────────────────────────────────────────────────────────

export function FiguresModule({ m }: { m: M<"figures"> }) {
  return (
    <div className="figs" data-tone={m.tone} data-count={m.items.length}>
      <dl className="figs-row">
        {m.items.map((f) => (
          <div key={f.id} className="fig">
            <dt className="fig-label">
              {f.label}
              <span className="fig-proj">{f.project.title}</span>
            </dt>
            <dd className="fig-value">{f.value}</dd>
          </div>
        ))}
      </dl>
      <Sources facts={m.items} />
    </div>
  );
}

// ─── index ───────────────────────────────────────────────────────────────

export function IndexModule({ m }: { m: M<"index"> }) {
  return (
    <ol className="idx">
      {m.projects.map((p, i) => (
        <li key={p.id}>
          <Link href={p.href} className="idx-row">
            <span className="idx-no">{String(i + 1).padStart(2, "0")}</span>
            <span className="idx-name">{p.title}</span>
            <span className="idx-sum">{p.summary}</span>
            <span className="idx-meta">
              {p.kind} · {p.year}
            </span>
            <Arrow />
          </Link>
        </li>
      ))}
    </ol>
  );
}
