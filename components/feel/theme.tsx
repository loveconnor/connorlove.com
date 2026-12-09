"use client";

import * as React from "react";
import { play } from "./sound";

// Three themes, cycled by one cord: paper (light), inspect (a design-tool
// canvas that outlines whatever you point at; stored as "grid"), ink
// (dark). The choice is saved; with none saved, the system decides between
// paper and ink. An inline script applies it before the first paint.

export type Theme = "light" | "grid" | "dark";
const ORDER: Theme[] = ["light", "grid", "dark"];
const LABEL: Record<Theme, string> = { light: "Light", grid: "Inspect", dark: "Dark" };
const KEY = "cl:theme";

/** Runs in <head> before paint. Keep it tiny and dependency-free. */
export const THEME_SCRIPT = `(function(){try{var d=document.documentElement,t=localStorage.getItem("${KEY}");if(!t)t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";d.setAttribute("data-theme",t==="dark"?"dark":"light");if(t==="grid")d.setAttribute("data-look","grid")}catch(e){}})()`;

function current(): Theme {
  const d = document.documentElement;
  if (d.getAttribute("data-look") === "grid") return "grid";
  return d.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

function apply(t: Theme) {
  const d = document.documentElement;
  const set = () => {
    d.setAttribute("data-theme", t === "dark" ? "dark" : "light");
    if (t === "grid") d.setAttribute("data-look", "grid");
    else d.removeAttribute("data-look");
    // Announce only once the attributes are in place (a view transition
    // runs this callback later), so every reader sees the new theme.
    window.dispatchEvent(new Event("cl:theme"));
  };
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce && "startViewTransition" in document) document.startViewTransition(set);
  else set();
  try {
    localStorage.setItem(KEY, t);
  } catch {}
}

const subscribe = (cb: () => void) => {
  window.addEventListener("cl:theme", cb);
  return () => window.removeEventListener("cl:theme", cb);
};

export function useTheme(): Theme {
  return React.useSyncExternalStore(subscribe, current, () => "light");
}

const REST = 46; // cord length at rest, below the top of the screen
const MAX = 44; // how far it can be pulled
const TRIGGER = 20; // pull past this and the theme changes

/**
 * A pull cord hanging from the top of the screen, like a lamp's. Pull it
 * down and let go to step to the next theme: paper, then inspect, then ink.
 * A click, Enter, or Space does the same pull for you. T works anywhere.
 */
export function ThemeToggle() {
  const theme = useTheme();
  const next = ORDER[(ORDER.indexOf(theme) + 1) % ORDER.length];
  const [pull, setPull] = React.useState(0);
  const [held, setHeld] = React.useState(false);
  const [swing, setSwing] = React.useState(0);
  const start = React.useRef<{ y: number; moved: boolean } | null>(null);

  const release = React.useCallback((amount: number) => {
    setHeld(false);
    setPull(0);
    if (amount >= TRIGGER) {
      apply(ORDER[(ORDER.indexOf(current()) + 1) % ORDER.length]);
      play("switch");
      setSwing((n) => n + 1);
    }
  }, []);

  // A scripted pull for clicks and keys.
  const tug = React.useCallback(() => {
    play("chain");
    setHeld(true);
    setPull(32);
    setTimeout(() => release(32), 170);
  }, [release]);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "t" || e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, select, [contenteditable]")) return;
      tug();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tug]);

  const uid = React.useId().replace(/:/g, "");
  const length = REST + pull;
  return (
    <div
      className="cord"
      data-held={held ? "" : undefined}
      data-now={theme}
      data-swing={swing === 0 ? undefined : swing % 2 ? "a" : "b"}
    >
      <span className="cord-line" style={{ height: length }} aria-hidden="true" />
      <button
        type="button"
        className="cord-bead"
        aria-label={`Theme: ${LABEL[theme]}. Pull for ${LABEL[next]}`}
        title={`Pull for ${LABEL[next].toLowerCase()} (T)`}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          start.current = { y: e.clientY, moved: false };
          setHeld(true);
        }}
        onPointerMove={(e) => {
          if (!start.current) return;
          const dy = e.clientY - start.current.y;
          if (Math.abs(dy) > 3) start.current.moved = true;
          // Resistance grows as it stretches, like a spring.
          const next = Math.max(0, Math.min(MAX, dy * (1 - Math.min(dy, 120) / 300)));
          // The ball chain rattles as each bead passes the pull point.
          if (Math.floor(next / 6) !== Math.floor(pull / 6)) play("chain");
          setPull(next);
        }}
        onPointerUp={(e) => {
          // A pointer pull should not leave a keyboard focus ring behind.
          e.currentTarget.blur();
          const s = start.current;
          start.current = null;
          if (!s) return;
          if (!s.moved) tug();
          else release(pull);
        }}
        onPointerCancel={() => {
          start.current = null;
          release(0);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            tug();
          }
        }}
      >
        <svg className="cord-knob" width="16" height="36" viewBox="0 0 16 36" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-body`} x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" className="pull-lo" />
              <stop offset="0.36" className="pull-hi" />
              <stop offset="0.6" className="pull-mid" />
              <stop offset="1" className="pull-lo" />
            </linearGradient>
            <linearGradient id={`${uid}-cap`} x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" className="pull-cap-lo" />
              <stop offset="0.45" className="pull-cap-hi" />
              <stop offset="1" className="pull-cap-lo" />
            </linearGradient>
          </defs>
          {/* The crimped connector that grips the last bead. */}
          <rect x="6" y="0" width="4" height="6" rx="1.2" fill={`url(#${uid}-cap)`} />
          {/* A turned bell, finished in the page's own ink. */}
          <path
            d="M8 5.5c1.6 0 2.1 2.6 2.9 6.2.7 3 3.6 6.6 3.6 12.1 0 5.6-2.9 9.7-6.5 9.7s-6.5-4.1-6.5-9.7c0-5.5 2.9-9.1 3.6-12.1C5.9 8.1 6.4 5.5 8 5.5Z"
            fill={`url(#${uid}-body)`}
          />
          <ellipse className="pull-shine" cx="5.6" cy="23" rx="0.9" ry="5" />
        </svg>
      </button>
      <span className="cord-hint" aria-hidden="true">
        {LABEL[next].toLowerCase()}
      </span>
    </div>
  );
}
