"use client";

import * as React from "react";

// The build: while a view is composed, the page is drawn the way a designer
// works in a design tool. A frame on the canvas, shapes dragged out while the
// guide thinks, then each section placed as a selected layer with its name and
// measured size, a collaborator's cursor moving to it. When the view is done
// the tool's chrome lifts away and leaves the page.

const FRAME_GLYPH = (
  <svg viewBox="0 0 12 12" aria-hidden="true">
    <path d="M3.5 1v10M8.5 1v10M1 3.5h10M1 8.5h10" />
  </svg>
);
const TEXT_GLYPH = (
  <svg viewBox="0 0 12 12" aria-hidden="true">
    <path d="M2 2.5h8M6 2.5v8" />
  </svg>
);

/* ── Build state, shared with the header, the sidebar and the footer ── */

export type BuildPhase = "idle" | "think" | "place" | "update";
export type BuildState = { phase: BuildPhase; shown: number; selected: string | null };
const IDLE: BuildState = { phase: "idle", shown: 0, selected: null };
let state = IDLE;
const subs = new Set<() => void>();

/** Called by the view as it builds; null returns everything to rest. */
export function setBuild(next: Partial<BuildState> | null) {
  const n = next ? { ...state, ...next } : IDLE;
  if (n.phase === state.phase && n.shown === state.shown && n.selected === state.selected) return;
  state = n;
  const root = document.documentElement;
  if (n.phase === "idle") delete root.dataset.build;
  else root.dataset.build = n.phase;
  subs.forEach((f) => f());
}
export function getBuild() {
  return state;
}
export function useBuild() {
  return React.useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => state,
    () => IDLE,
  );
}

/**
 * Selection chrome for one layer: outline, corner handles, the layer's name
 * above it and its measured size below. Sized from the parent element.
 */
export function LayerChrome({ name, kind = "frame" }: { name: string; kind?: "frame" | "text" }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const [size, setSize] = React.useState<[number, number] | null>(null);

  React.useEffect(() => {
    const host = ref.current?.parentElement;
    if (!host) return;
    const measure = () => {
      const r = host.getBoundingClientRect();
      setSize([Math.round(r.width), Math.round(r.height)]);
    };
    const ro = new ResizeObserver(measure);
    ro.observe(host);
    return () => ro.disconnect();
  }, []);

  return (
    <span ref={ref} className="layer-chrome" aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
      <span className="layer-tag">
        {kind === "text" ? TEXT_GLYPH : FRAME_GLYPH}
        {name}
      </span>
      {size && (
        <span className="layer-size">
          {size[0]} × {size[1]}
        </span>
      )}
    </span>
  );
}

/** A collaborator's cursor, named, as in a multiplayer design file. */
export function GuideCursor({ x, y, on, label = "Guide" }: { x: number; y: number; on: boolean; label?: string }) {
  return (
    <span className="guide-cursor" data-on={on || undefined} style={{ transform: `translate(${x}px, ${y}px)` }} aria-hidden="true">
      <svg viewBox="0 0 16 20" width="16" height="20">
        <path d="M1 1l13 7.2-5.6 1.4L5.6 18z" />
      </svg>
      <span className="guide-name">{label}</span>
    </span>
  );
}

/**
 * Shown while the guide is thinking and nothing has arrived yet: shapes are
 * dragged out right on the page, where the view's heading, media and caption
 * will land.
 */
export function BuildStage({ prompt }: { prompt: string | null }) {
  const frame = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => {
    // Reflect the actual drag on this screen without rendering React on every frame.
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const badge = entry.target.firstElementChild;
        const size = entry.borderBoxSize[0];
        if (!badge || !size) continue;
        const label = `${Math.round(size.inlineSize)} × ${Math.round(size.blockSize)}`;
        if (badge.textContent !== label) badge.textContent = label;
      }
    });
    frame.current?.querySelectorAll(".draw").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  React.useEffect(() => {
    setBuild({ phase: "think", shown: 0, selected: null });
    return () => {
      if (getBuild().phase === "think") setBuild(null);
    };
  }, []);
  return (
    <section className="build-stage" aria-busy="true">
      <p className="sr-only" role="status">
        Composing a page for “{prompt || "your question"}” from Connor’s published work.
      </p>
      <div ref={frame} className="build-frame" aria-hidden="true">
        <span className="draw draw-1">
          <span className="draw-size" />
        </span>
        <span className="draw draw-2">
          <span className="draw-size" />
        </span>
        <span className="draw draw-3">
          <span className="draw-size" />
        </span>
        <span className="draw draw-4">
          <span className="draw-size" />
        </span>
        <span className="build-cursor guide-cursor" data-on>
          <svg viewBox="0 0 16 20" width="16" height="20">
            <path d="M1 1l13 7.2-5.6 1.4L5.6 18z" />
          </svg>
          <span className="guide-name">Guide</span>
        </span>
      </div>
    </section>
  );
}

/** The layer glyphs, for the sidebar's layer list. */
export const GLYPH = { frame: FRAME_GLYPH, text: TEXT_GLYPH };
