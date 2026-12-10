"use client";

import * as React from "react";
import { holdScroll } from "./smooth-scroll";
import { Typed, typingMs } from "./typed";

const KEY = "cl-loaded";
const NAME = "Connor Love";
/** The frame sits this far outside the type, as the footer's selection does. */
const PAD_X = 12;
const PAD_Y = 10;

/**
 * Two tempos for the same moves. The first load follows the real load and
 * takes its time; opening a page is the same gesture, quicker, so moving
 * around the site never feels like waiting.
 */
const TEMPO = {
  load: { minMs: 1100, maxMs: 3600, typeStart: 380, pace: 64, holdMs: 420, flyMs: 1150, waitMs: 0 },
  route: { minMs: 520, maxMs: 520, typeStart: 160, pace: 42, holdMs: 240, flyMs: 950, waitMs: 3000 },
} as const;

// Runs in <head> before the first paint. Once per tab, never for reduced
// motion or without JavaScript: those visitors get the page directly.
export const PRELOADER_SCRIPT = `(function(){try{if(sessionStorage.getItem("${KEY}"))return;if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;document.documentElement.setAttribute("data-preloader","on")}catch(e){}})()`;

type Phase = "draw" | "type" | "fly" | "land";
type Mode = keyof typeof TEMPO;
type Run = { id: number; mode: Mode; label: string; path?: string };
type ProjectRef = { id: string; title: string };

/** The big pages, and what is typed when one opens: its own heading. */
function labelFor(path: string, projects: ProjectRef[]): string | null {
  if (path === "/work") return "Work.";
  if (path === "/writing") return "Writing";
  if (path === "/contact") return "Write to me.";
  // About is left out: its heading is a sentence, with nothing short to
  // type that it could land on.
  const m = path.match(/^\/projects\/([^/]+)\/?$/);
  if (m) return projects.find((p) => p.id === m[1])?.title ?? null;
  return null;
}

const norm = (s: string) => s.replace(/\s+/g, " ").trim().toLowerCase().replace(/\.$/, "");

/**
 * Where the typed label lands. On the first load, the header's name; when a
 * page opens, only that page's own heading, never the header, so the title
 * always settles into the page it opened. Must say the same thing and be on
 * screen.
 */
function findTarget(label: string, mode: Mode): HTMLElement | null {
  const want = norm(label);
  const els = document.querySelectorAll<HTMLElement>(mode === "load" ? ".identity .who" : "main h1");
  for (const el of els) {
    if (el.closest(".preloader")) continue;
    const text = el.getAttribute("aria-label") || el.textContent || "";
    if (norm(text) !== want) continue;
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.bottom > 0 && r.top < innerHeight) return el;
  }
  return null;
}

/**
 * Fill `into` with a copy of the text inside `from`, built the same way:
 * the same spans, each laid out as it is in place (inline or inline-block),
 * so the copy kerns and spaces exactly as the element it is about to
 * hand over to. Animations in the copy are switched off by CSS.
 */
function copyText(from: HTMLElement, into: HTMLElement) {
  const clone = from.cloneNode(true) as HTMLElement;
  const src = from.querySelectorAll<HTMLElement>("*");
  const dst = clone.querySelectorAll<HTMLElement>("*");
  src.forEach((el, i) => {
    const d = dst[i];
    if (!d) return;
    d.removeAttribute("class");
    d.removeAttribute("style");
    d.style.display = getComputedStyle(el).display;
  });
  into.replaceChildren(...clone.childNodes);
}

/** The box around an element's glyphs, as laid out (transforms included). */
function glyphs(el: Element) {
  const r = document.createRange();
  r.selectNodeContents(el);
  const b = r.getBoundingClientRect();
  return b.width ? b : null;
}

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
/** Close to the window's cubic-bezier(0.76, 0, 0.24, 1), so label and frame move as one. */
const easeInOut = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);

/**
 * Arrival, told as a few moves in a design file, on the first load and
 * again whenever a big page opens.
 * 1. A cursor drags out an empty frame. On the first load its live size is
 *    the progress, following the real load; on a page change it is quick.
 * 2. A label is typed into the frame, caret and all: the name, or the
 *    page's own title.
 * 3. The frame opens out to the screen, a window onto the page beneath,
 *    while the label flies into the very element that says the same thing
 *    (the header's name on first load, a page's own heading), where the real
 *    one takes over. Nothing vanishes; everything lands.
 */
export function Preloader({ projects }: { projects: ProjectRef[] }) {
  const [run, setRun] = React.useState<Run>({ id: 0, mode: "load", label: NAME });
  const [phase, setPhase] = React.useState<Phase>("draw");
  const stageRef = React.useRef<HTMLDivElement>(null);
  const nameRef = React.useRef<HTMLParagraphElement>(null);
  const frameRef = React.useRef<HTMLSpanElement>(null);
  const sizeRef = React.useRef<HTMLSpanElement>(null);
  const windowRef = React.useRef<HTMLDivElement>(null);
  const windowSizeRef = React.useRef<HTMLSpanElement>(null);

  // Opening a big page: start the moves on the click itself, so the canvas
  // covers the old page before the new one renders beneath it.
  React.useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      const label = labelFor(url.pathname, projects);
      if (!label) return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (document.documentElement.hasAttribute("data-preloader")) return;
      setPhase("draw");
      setRun((r) => ({ id: r.id + 1, mode: "route", label, path: url.pathname }));
    };
    // Capture, so it runs before the link's own handler starts navigating.
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [projects]);

  React.useEffect(() => {
    const html = document.documentElement;
    const tempo = TEMPO[run.mode];
    if (run.mode === "load") {
      // Not marked by the head script: the markup stays hidden by CSS.
      if (!html.hasAttribute("data-preloader")) return;
    } else {
      // Clear the last run's flight before the canvas shows again.
      const name = nameRef.current;
      const win = windowRef.current;
      if (name) {
        name.removeAttribute("style");
        name.removeAttribute("data-plain");
      }
      stageRef.current?.style.setProperty("--pw", "0");
      stageRef.current?.style.setProperty("--ph", "0");
      if (sizeRef.current) sizeRef.current.textContent = "0 × 0";
      if (win) {
        win.removeAttribute("style");
        win.querySelectorAll<HTMLElement>("span").forEach((s) => s.style.removeProperty("opacity"));
      }
      html.setAttribute("data-preloader", "on");
    }
    holdScroll(true);

    const t0 = performance.now();
    let target = run.mode === "load" ? 0.12 : 1;
    const bump = (v: number) => {
      target = Math.max(target, v);
    };
    const onLoad = () => bump(1);
    let cap = 0;
    if (run.mode === "load") {
      if (document.readyState !== "loading") bump(0.45);
      else document.addEventListener("DOMContentLoaded", () => bump(0.45), { once: true });
      document.fonts?.ready.then(() => bump(0.8));
      if (document.readyState === "complete") bump(1);
      else window.addEventListener("load", onLoad, { once: true });
      cap = window.setTimeout(() => bump(1), tempo.maxMs);
    }

    let eased = 0;
    let raf = 0;
    let flightRaf = 0;
    const timers: number[] = [];

    const done = () => {
      html.removeAttribute("data-preloader");
      holdScroll(false);
      if (run.mode === "load") {
        try {
          sessionStorage.setItem(KEY, "1");
        } catch {}
      }
      document.querySelectorAll('[data-pl-target="active"]').forEach((el) => el.setAttribute("data-pl-target", "landed"));
    };

    /**
     * The rest of the page fades in around the title as it settles. The
     * fade replaces each element's own entrance and stays in place after:
     * taking it off would hand the element back its entrance, which would
     * then play a second time.
     */
    const reveal = () => {
      const shown = [...document.querySelectorAll<HTMLElement>("[data-pl-hide]")];
      shown.forEach((el, i) => {
        el.removeAttribute("data-pl-hide");
        el.style.setProperty("--pl-i", String(Math.min(i, 5)));
        // Shown before by an earlier page change: restart its fade.
        if (el.hasAttribute("data-pl-reveal")) {
          el.style.animation = "none";
          void el.offsetWidth;
          el.style.removeProperty("animation");
        }
        el.setAttribute("data-pl-reveal", "");
      });
    };

    /**
     * Hide everything on the page except the landing element, so the frame
     * opens onto a clean canvas and only the title moves. That means every
     * sibling along the path from the target up to <body>; without a target,
     * all of <body> but the preloader.
     */
    const hideAround = (target: HTMLElement | null) => {
      const hide = (el: Element) => {
        if (el.classList.contains("preloader") || el.tagName === "SCRIPT") return;
        el.setAttribute("data-pl-hide", "");
      };
      if (!target) {
        [...document.body.children].forEach(hide);
        return;
      }
      for (let el: Element = target; el.parentElement && el !== document.body; el = el.parentElement) {
        for (const sib of el.parentElement.children) if (sib !== el) hide(sib);
      }
    };

    const fly = () => {
      const frame = frameRef.current;
      const win = windowRef.current;
      const name = nameRef.current;
      if (!frame || !win || !name) return done();

      // On a page change, wait for the new page to be there to land on.
      const dest = findTarget(run.label, run.mode);
      const waited = performance.now() - t0;
      const arrived = run.mode === "load" || location.pathname === run.path;
      if ((!arrived || !dest) && waited < tempo.waitMs + 1600) {
        timers.push(window.setTimeout(fly, 60));
        return;
      }

      // The window starts exactly on the drawn frame.
      const r = frame.getBoundingClientRect();
      win.style.transition = "none";
      Object.assign(win.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });

      // The landing spot may still be settling into place while the label
      // flies, so it is measured again every frame: the two arrive together.
      const first = name.getBoundingClientRect();
      // Where the glyphs sit inside the label's box, so the move can aim the
      // glyphs themselves at the heading's glyphs.
      const g0 = glyphs(name.querySelector(".ty") ?? name);
      const gx = g0 ? g0.left - first.left : 0;
      const gy = g0 ? g0.top - first.top : 0;
      const nameFs = parseFloat(getComputedStyle(name).fontSize);
      const startSpacing = parseFloat(getComputedStyle(name).letterSpacing) / nameFs || 0;
      if (dest) {
        dest.setAttribute("data-pl-target", "active");
        // Settle the landing spot first: any entrance still waiting on it or
        // on its containers (the header's drop-in, say) is finished now, so
        // the title lands where the element will stay, not where it starts.
        for (let el: Element | null = dest; el && el !== document.body; el = el.parentElement) {
          for (const a of el.getAnimations()) {
            try {
              a.finish();
            } catch {}
          }
        }
        // Take on the landing element's weight from the start of the move.
        name.style.fontWeight = getComputedStyle(dest).fontWeight;
        // The target may be set differently (the header name has no kerning),
        // so measure: at the target's spacing, how much wider or narrower
        // would the flown text land? Spread that over its letters so it
        // arrives at exactly the target's width.
        let spacingFix = 0;
        {
          const cs0 = getComputedStyle(dest);
          const fs0 = parseFloat(cs0.fontSize);
          const saved = name.style.letterSpacing;
          name.style.letterSpacing = `${parseFloat(cs0.letterSpacing) / fs0 || 0}em`;
          const k = glyphs(name.querySelector(".ty") ?? name);
          const to0 = glyphs(dest);
          const n = [...run.label].length;
          if (k && to0 && n) spacingFix = (to0.width - (k.width * fs0) / nameFs) / n / fs0;
          name.style.letterSpacing = saved;
        }
        const start = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / tempo.flyMs);
          const e = easeInOut(t);
          const cs = getComputedStyle(dest);
          const fs = parseFloat(cs.fontSize);
          const endSpacing = (parseFloat(cs.letterSpacing) / fs || 0) + spacingFix;
          // Measured every frame: the heading may still be settling in.
          const to = glyphs(dest);
          const s1 = fs / nameFs;
          // At full scale the glyphs sit at first + translate + offset * scale.
          const dx = to ? to.left - first.left - gx * s1 : 0;
          const dy = to ? to.top - first.top - gy * s1 : 0;
          if (t < 1) {
            const sc = 1 + (s1 - 1) * e;
            name.style.transform = `translate(${dx * e}px, ${dy * e}px) scale(${sc})`;
            name.style.letterSpacing = `${startSpacing + (endSpacing - startSpacing) * e}em`;
          } else {
            // Landed: set the label again at the heading's real size, as
            // plain text, rather than leave it scaled; scaled type spaces a
            // hair differently. Then place it by measuring both sets of
            // glyphs, not by prediction: the panel is anchored to the bottom
            // of the screen, so the smaller type moves the box itself.
            const plainText = name.querySelector<HTMLElement>(".pl-plain");
            if (plainText && !name.hasAttribute("data-plain")) copyText(dest, plainText);
            name.setAttribute("data-plain", "");
            name.style.fontSize = `${fs}px`;
            name.style.letterSpacing = cs.letterSpacing;
            name.style.transform = "none";
            const at = plainText && glyphs(plainText);
            if (at && to) name.style.transform = `translate(${to.left - at.left}px, ${to.top - at.top}px)`;
          }
          if (html.hasAttribute("data-preloader")) flightRaf = requestAnimationFrame(step);
        };
        flightRaf = requestAnimationFrame(step);
      }

      // The attribute, not React state, swaps the panel for the window, so
      // both change in the same frame. data-arrived stays: the header name
      // was delivered by the first flight and plays no entrance of its own.
      hideAround(dest);
      html.setAttribute("data-preloader", "lifting");
      if (run.mode === "load") html.setAttribute("data-arrived", "");
      setPhase("fly");
      void win.offsetWidth;
      win.style.transition = "";
      Object.assign(win.style, { left: "0px", top: "0px", width: "100vw", height: "100dvh" });
      if (!dest) {
        name.style.transform = "translate(0px, -24px) scale(0.92)";
        name.style.opacity = "0";
      }

      const label = win.querySelector<HTMLElement>(".pl-frame-name");
      const fade = (room: number, need: number) => String(Math.max(0, Math.min(1, room / need)));
      const track = () => {
        const b = win.getBoundingClientRect();
        const size = windowSizeRef.current;
        // The labels stay outside the frame, as in the editor, and fade as
        // the frame's edges meet the screen's rather than crowding the page.
        if (size) {
          size.textContent = `${Math.round(b.width)} × ${Math.round(b.height)}`;
          size.style.opacity = fade(innerHeight - b.bottom - 6, 30);
        }
        if (label) label.style.opacity = fade(b.top - 4, 24);
        if (html.getAttribute("data-preloader") === "lifting") raf = requestAnimationFrame(track);
      };
      raf = requestAnimationFrame(track);

      timers.push(
        // No pause at the end: the page starts to fade in while the title
        // covers its last few pixels, the frame chrome clears as it reaches
        // the screen's edges, and the hand-over follows the landing at once.
        window.setTimeout(reveal, tempo.flyMs - 180),
        window.setTimeout(() => setPhase("land"), tempo.flyMs - 240),
        window.setTimeout(done, tempo.flyMs + 50),
      );
    };

    const finishDraw = () => {
      setPhase("type");
      timers.push(window.setTimeout(fly, tempo.typeStart + typingMs(run.label, tempo.pace) + tempo.holdMs));
    };

    const tick = (now: number) => {
      const stage = stageRef.current;
      eased += (target - eased) * (run.mode === "load" ? 0.08 : 0.2);
      // A short pause before the drag starts, while the cursor arrives.
      const time = Math.max(0, (now - t0 - (run.mode === "load" ? 250 : 140)) / tempo.minMs);
      const p = Math.min(eased + 0.002, time, 1);
      // A diagonal drag: the height opens quickly, the width follows.
      const pw = easeOut(p);
      const ph = easeOut(Math.min(1, p / 0.3));
      if (stage) {
        stage.style.setProperty("--pw", pw.toFixed(4));
        stage.style.setProperty("--ph", ph.toFixed(4));
        const w = (stage.offsetWidth + PAD_X * 2) * pw;
        const h = (stage.offsetHeight + PAD_Y * 2) * ph;
        if (sizeRef.current) sizeRef.current.textContent = `${Math.round(w)} × ${Math.round(h)}`;
      }
      if (p >= 1) return finishDraw();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(flightRaf);
      clearTimeout(cap);
      timers.forEach(clearTimeout);
      window.removeEventListener("load", onLoad);
      // The attribute stays: in development React runs this effect twice,
      // and the second run picks the moves back up.
    };
  }, [run]);

  const tempo = TEMPO[run.mode];
  const frameName = `Frame ${run.id + 1}`;

  return (
    <div className="preloader" data-phase={phase} data-mode={run.mode} aria-hidden="true">
      {/* The page shows through this frame as it opens to the screen. */}
      <div ref={windowRef} className="pl-window" style={{ "--fly-ms": `${tempo.flyMs}ms` } as React.CSSProperties}>
        <span className="pl-frame-name">{frameName}</span>
        <i />
        <i />
        <i />
        <i />
        <span ref={windowSizeRef} className="pl-size" />
      </div>
      <div
        ref={stageRef}
        className="pl-stage"
        style={{ "--px": `${PAD_X}px`, "--py": `${PAD_Y}px` } as React.CSSProperties}
      >
        <p ref={nameRef} className="pl-name">
          {/* Keyed by run, so the typing starts over for each label. */}
          <Typed key={run.id} text={run.label} startMs={tempo.typeStart} pace={tempo.pace} />
          {/* Filled on landing with a copy of the heading's own text, built
              the same way, then swapped in. Left empty here so React never
              owns its children. */}
          <span className="pl-plain" />
        </p>
        <span ref={frameRef} className="pl-frame">
          <span className="pl-frame-name">{frameName}</span>
          <i />
          <i />
          <i />
          <i />
          <span ref={sizeRef} className="pl-size">
            0 × 0
          </span>
        </span>
        <span className="pl-cursor" key={run.id}>
          <svg width="18" height="20" viewBox="0 0 18 20" fill="none">
            <path
              d="M1.5 1.5v15.2l4.1-3.9 2.6 5.9 2.9-1.3-2.6-5.8h5.8L1.5 1.5Z"
              fill="var(--sel)"
              stroke="#fff"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </svg>
          <span className="pl-tag">Connor</span>
        </span>
      </div>
    </div>
  );
}
