"use client";

import { jumpTo } from "@/components/feel/smooth-scroll";
import { RoleWord } from "@/components/site/role-words";
import { Typed } from "@/components/feel/typed";
import * as React from "react";
import { ComposedView } from "@/components/composition/composed-view";
import { BuildStage } from "@/components/composition/build";
import { useCompose, type Revision } from "./compose-provider";
import { Composer } from "./composer";
import { ContextMargin, MobileContext } from "./context-margin";
import { CompareTray } from "./compare-tray";
import { takeAsk } from "./handoff";

const HEADLINE = "What would you like to see?";

const EXAMPLES = [
  { full: "Show me the design.", long: "Show me the design", short: "Design" },
  { full: "Go into the engineering.", long: "Go into the engineering", short: "Engineering" },
  { full: "Give me a quick introduction.", long: "Give me a quick introduction", short: "Quick introduction" },
];

/**
 * The home canvas. Server-rendered authored content comes in as children;
 * a composed view replaces it in the same canvas. The composer sits between
 * them at a fixed place in the tree, so it is never remounted.
 */
export function Experience({ children, seed }: { children?: React.ReactNode; seed?: Revision }) {
  const c = useCompose();
  const [specimen, setSpecimen] = React.useState(false);
  const typeSample = (
    <button
      type="button"
      className="type-sample"
      aria-label="Preview my typeface, LoveSans, in the headline"
      aria-pressed={specimen}
      title={specimen ? "Restore Host Grotesk" : "Try LoveSans in the headline"}
      onClick={() => setSpecimen((on) => !on)}
    >
      LoveSans
    </button>
  );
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

  const rev = c.current;
  const running = c.status === "requesting" || c.status === "assembling";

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
        <div>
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
            <section id="ask" className="opening" data-specimen={specimen || undefined} aria-labelledby="ask-title">
              <h1 id="ask-title" className="t-h1">
                {/* Typed in, caret and all, as the page arrives. */}
                <Typed text={HEADLINE} startMs={120} pace={26} />
              </h1>
              <p className="intro t-body">
                <span className="intro-long">
                  I’m Connor, a{" "}
                  <RoleWord role="design" className="role-prose">
                    designer
                  </RoleWord>{" "}
                  and{" "}
                  <RoleWord role="dev" className="role-prose">
                    developer
                  </RoleWord>
                  . I study computer science and engineering at{" "}
                  <RoleWord role="osu" className="role-prose">
                    Ohio State
                  </RoleWord>
                  . Try my typeface, {typeSample}, on this headline or ask a question to rearrange the page.
                </span>
                <span className="intro-short">I’m Connor. I design and build software. Try my typeface, {typeSample}, or ask a question to rearrange the page.</span>
              </p>
              <div className="examples" role="group" aria-label="Example requests">
                {EXAMPLES.map((e) => (
                  <button
                    key={e.full}
                    type="button"
                    className="example"
                    aria-label={e.full}
                    onClick={() => c.submit(e.full)}
                    disabled={running}
                  >
                    <span className="ex-long">{e.long}</span>
                    <span className="ex-short">{e.short}</span>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
        <Composer docked={!!rev || running} />
        <div>{!rev && !running && children}</div>
      </main>
      <CompareTray />
    </div>
  );
}
