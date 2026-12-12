"use client";

import { jumpTo } from "@/components/feel/smooth-scroll";
import { Introduction } from "./introduction";
import * as React from "react";
import { ComposedView } from "@/components/composition/composed-view";
import { BuildStage } from "@/components/composition/build";
import { useCompose, type Revision } from "./compose-provider";
import { Composer } from "./composer";
import { ContextMargin, MobileContext } from "./context-margin";
import { CompareTray } from "./compare-tray";
import { takeAsk } from "./handoff";

/**
 * The home canvas. Server-rendered authored content comes in as children;
 * a composed view replaces it in the same canvas. The composer sits between
 * them at a fixed place in the tree, so it is never remounted.
 */
export function Experience({ children, seed }: { children?: React.ReactNode; seed?: Revision }) {
  const c = useCompose();
  const { seed: seedView } = c;
  React.useEffect(() => {
    if (seed) seedView(seed);
  }, [seed, seedView]);

  // A question asked on another page arrives here and is sent once.
  const { submit, setContext } = c;
  React.useEffect(() => {
    const q = takeAsk();
    if (!q) return;
    if (q.context) setContext(q.context);
    jumpTo(0);
    submit(q.prompt);
  }, [submit, setContext]);

  // Render a shared comparison in the first HTML response. Once the
  // provider has taken over, Start over must be able to clear it.
  const [initialView, setInitialView] = React.useState(seed);
  if (initialView && c.current) setInitialView(undefined);
  const rev = c.current ?? initialView ?? null;
  const running = c.status === "requesting" || c.status === "assembling";

  const opening = !rev && !running && !c.thinking;

  // Observe the inline slot, never the field that moves to the viewport.
  const slot = React.useRef<HTMLDivElement>(null);
  const [floating, setFloating] = React.useState(false);
  React.useLayoutEffect(() => {
    const el = slot.current;
    if (!opening || !el) return;
    const observer = new IntersectionObserver(([entry]) => {
      const above = entry.boundingClientRect.bottom <= (entry.rootBounds?.top ?? 60);
      if (above) el.style.minHeight = `${entry.boundingClientRect.height}px`;
      else el.style.removeProperty("min-height");
      setFloating(above);
    }, { rootMargin: "-60px 0px 0px" });
    observer.observe(el);
    return () => {
      observer.disconnect();
      el.style.removeProperty("min-height");
    };
  }, [opening]);

  // Restore the reading position when this route is shown again.
  React.useEffect(() => {
    if (!rev) return;
    const y = rev.scrollY;
    if (y > 0) requestAnimationFrame(() => jumpTo(y));
    return () => {
      rev.scrollY = window.scrollY;
    };
    // Only on show/hide of the route, not on every module.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rev?.id]);

  return (
    <div className="wrap layout">
      <ContextMargin rev={rev} thinking={c.thinking ? c.submitted : null} />
      <main id="main" className="canvas" data-canvas="" tabIndex={-1}>
        <div
          className={opening ? "opening" : undefined}
          id={opening ? "ask" : undefined}
          role={opening ? "region" : undefined}
          aria-labelledby={opening ? "ask-title" : undefined}
        >
          {c.thinking ? (
            <BuildStage prompt={c.submitted} />
          ) : rev ? (
            <>
              <MobileContext rev={rev} />
              <ComposedView key={rev.id} rev={rev} running={running} />
            </>
          ) : running ? (
            <BuildStage prompt={c.submitted} />
          ) : (
            <Introduction />
          )}
          <div ref={slot} className="ask-slot">
            <Composer docked={!!rev || running || (opening && floating)} />
          </div>
        </div>
        <div>{!rev && !running && children}</div>
      </main>
      <CompareTray />
    </div>
  );
}
