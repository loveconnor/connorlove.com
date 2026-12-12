"use client";

import * as React from "react";

const PROMPT = "The forecast tests are failing. Find the cause, fix it in src/forecast.js, and run the tests.";

// The session from the film, step by step, in plain words. It summarizes
// the recorded run; it does not imitate the CLI's exact output.
const STEPS: { text: string; tone?: "fail" | "pass" | "find" }[] = [
  { text: "Reads the forecast code and its tests" },
  { text: "Runs the suite", tone: "fail" },
  { text: "Finds the cause: highs and lows start at zero, and dates are grouped in UTC instead of the requested time zone", tone: "find" },
  { text: "Edits src/forecast.js" },
  { text: "Reruns the tests until all three pass", tone: "pass" },
];

export function HandworkReplay() {
  const ref = React.useRef<HTMLDivElement>(null);
  const [typed, setTyped] = React.useState(0);
  const [step, setStep] = React.useState(-1);
  const [run, setRun] = React.useState(0);

  // Start when the terminal scrolls into view, and on every replay.
  React.useEffect(() => {
    const el = ref.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let timers: ReturnType<typeof setTimeout>[] = [];
    const start = () => {
      if (reduce) {
        setTyped(PROMPT.length);
        setStep(STEPS.length);
        return;
      }
      setTyped(0);
      setStep(-1);
      let t = 300;
      for (let i = 1; i <= PROMPT.length; i++) {
        t += 14 + (PROMPT[i - 1] === " " ? 18 : 0);
        timers.push(setTimeout(() => setTyped(i), t));
      }
      t += 500;
      for (let s = 0; s <= STEPS.length; s++) {
        timers.push(setTimeout(() => setStep(s), t));
        t += s === 2 ? 1500 : 1000;
      }
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        start();
        io.disconnect();
      }
    }, { threshold: 0.4 });
    io.observe(el);
    return () => {
      io.disconnect();
      timers.forEach(clearTimeout);
      timers = [];
    };
  }, [run]);

  const done = step >= STEPS.length;
  return (
    <div ref={ref} className="sig-term" aria-label="A replay of the Handwork session from the film">
      <div className="sig-term-bar">
        <span className="dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span>handwork — forecast-api</span>
        <button type="button" className="sig-term-replay" onClick={() => setRun((r) => r + 1)} disabled={!done}>
          Replay
        </button>
      </div>
      <div className="session-split">
        <div className="sig-term-body">
          <p className="prompt">
            <span className="caret-mark" aria-hidden="true">›</span>
            <span>
              {PROMPT.slice(0, typed)}
              {typed < PROMPT.length && <span className="cursor" aria-hidden="true" />}
            </span>
          </p>
          <ol>
            {STEPS.map((s, i) => (
              <li key={s.text} style={{ visibility: i <= step ? "visible" : "hidden" }} data-tone={s.tone} data-state={i < step ? "done" : "active"}>
                <span className="mark" aria-hidden="true" />
                {s.text}
              </li>
            ))}
          </ol>
          <p className="sig-term-done" style={{ visibility: done ? "visible" : "hidden" }}>3 of 3 tests pass</p>
        </div>
        <div className="session-changes">
          <p>src/forecast.js</p>
          <p className="session-caption">Change summary</p>
          <div data-active={step >= 2 || undefined}>
            <span>− Start highs and lows at zero</span>
            <span>− Group dates in UTC</span>
          </div>
          <div data-active={step >= 3 || undefined}>
            <span>+ Compute highs and lows from readings</span>
            <span>+ Use the requested time zone</span>
          </div>
          <p className="session-caption" role="status">{done ? "Verified" : step >= 3 ? "Checking the fix…" : step >= 1 ? "Tests failing" : "Reading the project…"}</p>
        </div>
      </div>
    </div>
  );
}
