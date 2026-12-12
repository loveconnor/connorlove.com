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

const STEP_MS = 270; // between layers placed
const TYPE_MS = 16; // per heading character
const SETTLE_MS = 360; // selection lingers on the last layer

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function ComposedView({ rev, running }: { rev: Revision; running: boolean }) {
  const { revisions, restore, retry, announce } = useCompose();
  const previous = revisions.find((r) => r.id !== rev.id && r.complete);
  const sectionCount = rev.modules.length;
  const first = rev.modules[0];
  const specimenOnly = sectionCount === 1 && first.type === "project" &&
    first.project.id === "lovesans" && (rev.frame.density === "brief" ||
      (first.facts.length === 1 && first.facts[0].id === "lovesans.purpose"));

  // The build plays once, for a newly composed view.
  const [building, setBuilding] = React.useState(() => !!rev.fresh && !reduced());
  const letters = React.useMemo(() => Array.from(rev.frame.heading), [rev.frame.heading]);
  const [typed, setTyped] = React.useState(() => (building ? 0 : letters.length));
  const [shown, setShown] = React.useState(() => (building ? 0 : rev.modules.length));
  const headingDone = typed >= letters.length;
  // An art-directed opening image is its own layer, placed after the heading.
  const opening = rev.frame.media ? (rev.frame.opening ?? "plain") : "plain";
  const hasCover = opening !== "plain";
  const [coverPlaced, setCoverPlaced] = React.useState(() => !building || !hasCover);
  const coverStep = building && headingDone && !coverPlaced;

  // Type the heading, like a text layer being written.
  React.useEffect(() => {
    if (!building || headingDone) return;
    const start = performance.now();
    let raf = 0;
    const type = (now: number) => {
      const count = Math.min(letters.length, Math.max(0, Math.floor((now - start) / TYPE_MS)));
      setTyped(count);
      if (count < letters.length) raf = requestAnimationFrame(type);
    };
    raf = requestAnimationFrame(type);
    return () => cancelAnimationFrame(raf);
  }, [building, headingDone, letters.length]);

  // Then place one layer at a time, whatever the stream's pace.
  React.useEffect(() => {
    if (!coverStep) return;
    const t = setTimeout(() => setCoverPlaced(true), STEP_MS);
    return () => clearTimeout(t);
  }, [coverStep]);

  React.useEffect(() => {
    if (!building || !headingDone || !coverPlaced) return;
    if (shown < rev.modules.length) {
      const t = setTimeout(() => setShown((n) => n + 1), shown === 0 ? 120 : STEP_MS);
      return () => clearTimeout(t);
    }
    if (!running) {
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
    // Park above the heading while the caret types. Follow the actual
    // selection on resize, including changes to a split layout.
    const position = () => {
      const v = view.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      const x = Math.max(0, Math.min(r.right - v.left, v.width) - 72);
      const y = r.top - v.top + (selected === "head" ? -49 : 28);
      setCursor({ x, y });
    };
    position();
    const observer = new ResizeObserver(position);
    observer.observe(view);
    observer.observe(el);
    return () => observer.disconnect();
  }, [selected]);

  // Tell the header, sidebar and footer where the build is.
  const updating = !building && running;
  React.useEffect(() => {
    if (building) setBuild({ phase: "place", shown, selected });
    else if (updating) setBuild({ phase: "update", shown: 0, selected: null });
    else setBuild(null);
  }, [building, updating, shown, selected]);
  React.useEffect(() => () => setBuild(null), []);

  const visible = building ? rev.modules.slice(0, shown) : rev.modules;
  const announced = React.useRef(false);
  React.useEffect(() => {
    if (!rev.fresh || announced.current || !rev.complete || running || visible.length !== sectionCount) return;
    announced.current = true;
    if (!building) rev.fresh = false;
    announce("Your view is ready");
  }, [announce, building, rev, running, visible.length, sectionCount]);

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
          specimenOnly={specimenOnly}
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
            {headingDone ? heading : (
              <>
                {/* Lay out the whole line so words never jump as they finish. */}
                <span className="type-caret">{letters.slice(0, typed).join("")}</span>
                <span className="type-rest">{letters.slice(typed).join("")}</span>
              </>
            )}
          </span>
          {building && selected === "head" && <LayerChrome name="Heading" kind="text" />}
        </h1>
        {!specimenOnly && <p className="view-meta t-caption muted">
          {rev.complete && sectionCount > 0 ? (
            <><RollingNumber value={sectionCount} /> {sectionCount === 1 ? "section" : "sections"}, all from Connor’s published work</>
          ) : "From Connor’s published work"}
        </p>}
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
