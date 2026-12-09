"use client";

import { RollingNumber } from "@/components/feel/rolling-number";
import * as React from "react";
import type { ResolvedModule } from "@/lib/composition/types";
import type { Revision } from "@/components/portfolio/compose-provider";
import { useCompose } from "@/components/portfolio/compose-provider";
import { ModuleView } from "./modules";
import { GuideCursor, LayerChrome, setBuild } from "./build";
import { PlateImage } from "./media";

export const anchorFor = (key: string) => `v-${key}`;

type Group = { compact: boolean; items: { m: ResolvedModule; index: number }[] };

/** Consecutive compact projects read as one list rather than spaced sections. */
function group(modules: ResolvedModule[]): Group[] {
  const out: Group[] = [];
  modules.forEach((m, index) => {
    const compact = m.type === "project" && m.presentation === "compact";
    const last = out[out.length - 1];
    if (compact && last?.compact) last.items.push({ m, index });
    else out.push({ compact, items: [{ m, index }] });
  });
  return out;
}

const STEP_MS = 620; // between layers placed
const TYPE_MS = 26; // per heading character
const SETTLE_MS = 1100; // selection lingers on the last layer

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function ComposedView({ rev, running }: { rev: Revision; running: boolean }) {
  const { revisions, restore, retry } = useCompose();
  const previous = revisions.find((r) => r.id !== rev.id && r.complete);
  const sectionCount = rev.modules.length;

  // The build plays once, for a newly composed view.
  const [building, setBuilding] = React.useState(() => !!rev.fresh && !reduced());
  const [typed, setTyped] = React.useState(() => (building ? 0 : rev.frame.heading.length));
  const [shown, setShown] = React.useState(() => (building ? 0 : rev.modules.length));
  const headingDone = typed >= rev.frame.heading.length;
  // An art-directed opening image is its own layer, placed after the heading.
  const opening = rev.frame.media ? (rev.frame.opening ?? "plain") : "plain";
  const hasCover = opening !== "plain";
  const [coverPlaced, setCoverPlaced] = React.useState(() => !building || !hasCover);
  const coverStep = building && headingDone && !coverPlaced;

  // Type the heading, like a text layer being written.
  React.useEffect(() => {
    if (!building || headingDone) return;
    const t = setTimeout(() => setTyped((n) => Math.min(rev.frame.heading.length, n + 2)), TYPE_MS * 2);
    return () => clearTimeout(t);
  }, [building, headingDone, typed, rev.frame.heading.length]);

  // Then place one layer at a time, whatever the stream's pace.
  React.useEffect(() => {
    if (!coverStep) return;
    const t = setTimeout(() => setCoverPlaced(true), STEP_MS);
    return () => clearTimeout(t);
  }, [coverStep]);

  React.useEffect(() => {
    if (!building || !headingDone || !coverPlaced) return;
    if (shown < rev.modules.length) {
      const t = setTimeout(() => setShown((n) => n + 1), shown === 0 ? 380 : STEP_MS);
      return () => clearTimeout(t);
    }
    if (rev.complete && !running) {
      const t = setTimeout(() => {
        rev.fresh = false;
        setBuilding(false);
      }, SETTLE_MS);
      return () => clearTimeout(t);
    }
  }, [building, headingDone, coverPlaced, shown, rev, running]);

  // The guide's cursor goes to whatever was just placed.
  const viewRef = React.useRef<HTMLDivElement>(null);
  const [cursor, setCursor] = React.useState({ x: 0, y: 0 });
  const selected = !building
    ? null
    : !headingDone
      ? "head"
      : coverStep
        ? "cover"
        : shown === 0
          ? hasCover
            ? "cover"
            : "head"
          : rev.modules[shown - 1]?.key;
  React.useLayoutEffect(() => {
    const view = viewRef.current;
    if (!view || !selected) return;
    const el =
      selected === "head"
        ? view.querySelector<HTMLElement>(".view-head .t-h1")
        : selected === "cover"
          ? view.querySelector<HTMLElement>(".head-media .plate-img")
          : view.querySelector<HTMLElement>(`[data-module-key="${CSS.escape(selected)}"]`);
    if (!el) return;
    const v = view.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const x = selected === "head" ? r.left - v.left + Math.min(r.width, 40 + typed * 9) : r.right - v.left - 24;
    // Kept inside the frame, with room for its name tag.
    setCursor({ x: Math.max(0, Math.min(x, v.width - 72)), y: r.top - v.top + (selected === "head" ? r.height - 6 : 28) });
  }, [selected, typed]);

  // Tell the header, sidebar and footer where the build is.
  const updating = !building && running;
  React.useEffect(() => {
    if (building) setBuild({ phase: "place", shown, selected });
    else if (updating) setBuild({ phase: "update", shown: 0, selected: null });
    else setBuild(null);
  }, [building, updating, shown, selected]);
  React.useEffect(() => () => setBuild(null), []);

  const visible = rev.modules.slice(0, shown);

  const section = ({ m, index }: { m: ResolvedModule; index: number }) => {
    const placing = building && m.key === selected;
    return (
      <section
        key={m.key}
        id={anchorFor(m.key)}
        data-module-key={m.key}
        aria-label={m.label}
        className={building ? "layer-place" : undefined}
        data-selected={placing || undefined}
      >
        <ModuleView
          m={m}
          index={index}
          priority={index === 0}
          pageHeading={rev.frame.heading}
          continued={m.type === "project" && rev.modules.slice(0, index).some((x) => (x.type === "project" || x.type === "evidence") && x.project.id === m.project.id)}
        />
        {placing && <LayerChrome name={m.label} kind={m.type === "answer" || m.type === "statement" ? "text" : "frame"} />}
      </section>
    );
  };

  const heading = rev.frame.heading;

  return (
    <div
      ref={viewRef}
      className="view"
      data-family={rev.frame.family}
      data-density={rev.frame.density}
      data-accent={rev.frame.accent ?? "ink"}
      data-headline={rev.frame.headline ?? "display"}
      data-opening={opening}
      data-building={building || undefined}
      data-updating={updating || undefined}
    >
      <header className="view-head">
        <div className="head-text">
        <h1 className="t-h1" id="view-title" tabIndex={-1} aria-label={heading} data-selected={(building && selected === "head") || undefined}>
          <span aria-hidden="true">
            {heading.slice(0, typed)}
            {building && !headingDone && <span className="type-caret" />}
          </span>
          {building && selected === "head" && <LayerChrome name="Heading" kind="text" />}
        </h1>
        <p className="view-meta t-caption muted">
          <RollingNumber value={building ? shown : sectionCount} /> {(building ? shown : sectionCount) === 1 ? "section" : "sections"}, all
          from Connor’s published work
        </p>
        </div>
        {hasCover && rev.frame.media && (!building || headingDone) && (
          <div className={`head-media${building ? " layer-place" : ""}`} id="view-cover">
            <PlateImage
              media={rev.frame.media}
              sizes={opening === "poster" ? "(min-width: 1180px) 1060px, 100vw" : "(min-width: 1180px) 520px, 100vw"}
              priority
            />
            <p className="caption">{rev.frame.media.caption}</p>
            {building && selected === "cover" && <LayerChrome name="Opening image" kind="frame" />}
          </div>
        )}
      </header>

      {!rev.complete && !running && (
        <div className="incomplete" role="note">
          <span>This view is incomplete.</span>
          <button type="button" className="q-btn" onClick={retry}>
            Retry
          </button>
          {previous && (
            <button type="button" className="q-btn" onClick={() => restore(previous.id)}>
              Previous view
            </button>
          )}
        </div>
      )}

      <div className="modules">
        {group(visible).map((g) =>
          g.compact ? (
            <div key={`g-${g.items[0].m.key}`} className="compact-stack">
              {g.items.map(section)}
            </div>
          ) : (
            section(g.items[0])
          ),
        )}
      </div>
      <GuideCursor x={cursor.x} y={cursor.y} on={building} />
    </div>
  );
}
