"use client";

import { glideTo } from "@/components/feel/smooth-scroll";
import { RollingNumber } from "@/components/feel/rolling-number";
import * as React from "react";
import { anchorFor } from "@/components/composition/composed-view";
import { Disclosure } from "@/components/composition/disclosure";
import { useCompose, type Revision } from "./compose-provider";
import { EarlierViews, ShareView } from "./dialogs";
import { GLYPH, useBuild } from "@/components/composition/build";

type Item = { id: string; label: string; kind?: "frame" | "text" };

export const OPENING_INDEX: Item[] = [
  { id: "ask", label: "Ask" },
  { id: "work", label: "Work" },
  { id: "writing", label: "Writing" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];

function useActive(ids: string[]) {
  const [active, setActive] = React.useState<string | null>(ids[0] ?? null);
  const key = ids.join("|");
  React.useEffect(() => {
    const els = key
      .split("|")
      .map((id) => document.getElementById(id))
      .filter((x): x is HTMLElement => !!x);
    if (!els.length) return;
    const visible = new Map<string, number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) visible.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0);
        const first = els.find((el) => (visible.get(el.id) ?? 0) > 0);
        if (first) setActive(first.id);
      },
      { rootMargin: "-96px 0px -45% 0px", threshold: [0, 0.01, 0.2] },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [key]);
  return active;
}

/** Glides to a section instead of jumping, unless motion is reduced. */
function glide(e: React.MouseEvent<HTMLAnchorElement>, id: string) {
  const el = document.getElementById(id);
  if (!el || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  glideTo(el);
  history.replaceState(null, "", `#${id}`);
  // Move focus for keyboard and screen reader users, without a second jump.
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}

function Index({ items, selected, layers }: { items: Item[]; selected?: string | null; layers?: boolean }) {
  const { focusComposer } = useCompose();
  const active = useActive(items.map((i) => i.id));
  const on = (id: string) => (layers ? selected === id : active === id);
  return (
    <nav aria-label="On this page">
      <ul className="m-index" data-layers={layers || undefined}>
        {items.map((i) => (
          <li key={i.id}>
            <a
              href={`#${i.id}`}
              onClick={(e) => {
                if (i.id !== "ask" || e.metaKey || e.ctrlKey || e.shiftKey) return glide(e, i.id);
                e.preventDefault();
                focusComposer();
              }}
              data-active={on(i.id) ? "" : undefined}
              aria-current={!layers && active === i.id ? "location" : undefined}
            >
              <span className="m-glyph" aria-hidden="true">
                {i.kind === "text" ? GLYPH.text : GLYPH.frame}
              </span>
              <span className="m-name">{i.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** While the guide is thinking: shapes appear in the layer list as they are drawn. */
function DrawingLayers() {
  return (
    <ul className="m-index" data-layers="" aria-hidden="true">
      {["Rectangle 1", "Rectangle 2", "Rectangle 3", "Rectangle 4"].map((l, i) => (
        <li key={l} className="m-drawn" style={{ "--i": i } as React.CSSProperties}>
          <span className="m-row">
            <span className="m-glyph">
              <svg viewBox="0 0 12 12">
                <rect x="1.5" y="2.5" width="9" height="7" rx="1" />
              </svg>
            </span>
            <span className="m-name">{l}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function ViewActions({ rev }: { rev: Revision }) {
  const { revisions, reset, status } = useCompose();
  const running = status === "requesting" || status === "assembling";
  return (
    <div className="m-actions">
      <EarlierViews
        trigger={
          <button type="button" className="q-btn is-muted">
            Earlier views
            {revisions.length > 1 && (
              <span className="count-pill">
                <RollingNumber value={revisions.length} />
              </span>
            )}
          </button>
        }
      />
      <ShareView
        rev={rev}
        trigger={
          <button type="button" className="q-btn is-muted" disabled={!rev.complete || !rev.plan || running}>
            Share this view
          </button>
        }
      />
      <button type="button" className="q-btn is-muted" onClick={reset}>
        Start over
      </button>
    </div>
  );
}

function Question({ rev }: { rev: Revision }) {
  const { focusComposer } = useCompose();
  return (
    <div>
      <p className="m-label">{rev.shared ? "A shared view" : "You asked"}</p>
      {!rev.shared && <p className="m-question">“{rev.prompt}”</p>}
      {!rev.shared && (
        <button type="button" className="q-btn is-muted !min-h-9 mt-1" onClick={() => focusComposer(rev.prompt)}>
          Edit
        </button>
      )}
    </div>
  );
}

export function ContextMargin({ rev, thinking }: { rev: Revision | null; thinking?: string | null }) {
  const build = useBuild();
  if (thinking) {
    return (
      <aside className="margin" aria-label="About this view">
        <div>
          <p className="m-label">You asked</p>
          <p className="m-question">“{thinking}”</p>
        </div>
        <DrawingLayers />
      </aside>
    );
  }
  if (!rev) {
    return (
      <aside className="margin" aria-label="Page context">
        <p className="m-label">On this page</p>
        <Index items={OPENING_INDEX} />
      </aside>
    );
  }
  const placing = build.phase === "place";
  const all: Item[] = rev.modules.map((m) => ({ id: anchorFor(m.key), label: m.label, kind: m.type === "answer" ? "text" : "frame" }));
  const cover = rev.frame.media && rev.frame.opening && rev.frame.opening !== "plain";
  const coverShown = cover && (build.selected === "cover" || build.shown > 0);
  const items: Item[] = placing
    ? [
        { id: "view-title", label: "Heading", kind: "text" },
        ...(coverShown ? [{ id: "view-cover", label: "Opening image", kind: "frame" as const }] : []),
        ...all.slice(0, build.shown),
      ]
    : all;
  const selected = !placing
    ? null
    : build.selected === "head"
      ? "view-title"
      : build.selected === "cover"
        ? "view-cover"
        : build.selected
          ? anchorFor(build.selected)
          : null;
  return (
    <aside className="margin" aria-label="About this view">
      <Question rev={rev} />
      <Index items={items} selected={selected} layers={placing} />
      <ViewActions rev={rev} />
    </aside>
  );
}

/** Below 1180px the margin becomes one line and a disclosure. */
export function MobileContext({ rev }: { rev: Revision }) {
  const { focusComposer } = useCompose();
  const items = rev.modules.map((m) => ({ id: anchorFor(m.key), label: m.label }));
  return (
    <div className="m-mobile">
      <p className="t-caption muted">
        {rev.shared ? (
          "A shared view"
        ) : (
          <>
            You asked <span className="text-ink">“{rev.prompt}”</span>{" "}
            <button type="button" className="q-btn is-muted !min-h-0 !text-[14px] underline" onClick={() => focusComposer(rev.prompt)}>
              Edit
            </button>
          </>
        )}
      </p>
      <Disclosure label="About this view">
        <Index items={items} />
        <ViewActions rev={rev} />
      </Disclosure>
    </div>
  );
}
