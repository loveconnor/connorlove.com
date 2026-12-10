"use client";

import * as React from "react";
import { holdScroll } from "./smooth-scroll";
import { Typed, typingMs } from "./typed";

const KEY = "cl-loaded";
const NAME = "Connor Love";
/** The drag never finishes faster than this, so it reads as a gesture, not a flicker. */
const MIN_MS = 1100;
/** A slow network never holds the page longer than this. */
const MAX_MS = 3600;
/** Typing pace for the name, ms per key. */
const PACE = 64;
/** A beat between the drag ending and the first key. */
const TYPE_START = 380;
/** The caret blinks this long after the last key before the frame opens. */
const HOLD_MS = 420;
/** The frame opening to the screen while the name flies to the header. */
const FLY_MS = 1150;
/** The frame sits this far outside the type, as the footer's selection does. */
const PAD_X = 12;
const PAD_Y = 10;

// Runs in <head> before the first paint. Once per tab, never for reduced
// motion or without JavaScript: those visitors get the page directly.
export const PRELOADER_SCRIPT = `(function(){try{if(sessionStorage.getItem("${KEY}"))return;if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;document.documentElement.setAttribute("data-preloader","on")}catch(e){}})()`;

type Phase = "draw" | "type" | "fly" | "land";

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
/** Close to the window's cubic-bezier(0.76, 0, 0.24, 1), so name and frame move as one. */
const easeInOut = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);

/**
 * The site's arrival, told as a few moves in a design file.
 * 1. A cursor drags out an empty frame. Its live size is the progress: it
 *    follows the real load (document, fonts, then every asset).
 * 2. The name is typed into the frame, caret and all.
 * 3. The frame opens out to the screen, a window onto the site beneath,
 *    while the name flies up and shrinks into its place in the header,
 *    where the real one takes over. Nothing vanishes; everything lands.
 */
export function Preloader() {
  const [gone, setGone] = React.useState(false);
  const [phase, setPhase] = React.useState<Phase>("draw");
  const stageRef = React.useRef<HTMLDivElement>(null);
  const nameRef = React.useRef<HTMLParagraphElement>(null);
  const frameRef = React.useRef<HTMLSpanElement>(null);
  const sizeRef = React.useRef<HTMLSpanElement>(null);
  const windowRef = React.useRef<HTMLDivElement>(null);
  const windowSizeRef = React.useRef<HTMLSpanElement>(null);

  React.useEffect(() => {
    const html = document.documentElement;
    // Not marked by the head script: the markup stays hidden by CSS.
    if (!html.hasAttribute("data-preloader")) return;
    holdScroll(true);

    const t0 = performance.now();
    let target = 0.12;
    const bump = (v: number) => {
      target = Math.max(target, v);
    };
    if (document.readyState !== "loading") bump(0.45);
    else document.addEventListener("DOMContentLoaded", () => bump(0.45), { once: true });
    document.fonts?.ready.then(() => bump(0.8));
    const onLoad = () => bump(1);
    if (document.readyState === "complete") bump(1);
    else window.addEventListener("load", onLoad, { once: true });
    const cap = window.setTimeout(() => bump(1), MAX_MS);

    let eased = 0;
    let raf = 0;
    let cancelFlight = () => {};
    const timers: number[] = [];

    const done = () => {
      html.removeAttribute("data-preloader");
      holdScroll(false);
      try {
        sessionStorage.setItem(KEY, "1");
      } catch {}
      setGone(true);
    };

    const fly = () => {
      const frame = frameRef.current;
      const win = windowRef.current;
      const name = nameRef.current;
      if (!frame || !win || !name) return done();

      // The window starts exactly on the drawn frame.
      const r = frame.getBoundingClientRect();
      win.style.transition = "none";
      Object.assign(win.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });

      // The name's landing spot: the header's own name. The header is still
      // dropping into place while the name flies, so the target is measured
      // again every frame and the two arrive together, with no jump.
      const who = document.querySelector<HTMLElement>(".identity .who");
      const first = name.getBoundingClientRect();
      const nameFs = parseFloat(getComputedStyle(name).fontSize);
      const startSpacing = parseFloat(getComputedStyle(name).letterSpacing) / nameFs || 0;
      const landed = !!who && who.getBoundingClientRect().width > 0;
      let flightRaf = 0;
      const flight = (start: number) => {
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / FLY_MS);
          const e = easeInOut(t);
          const cs = getComputedStyle(who!);
          const fs = parseFloat(cs.fontSize);
          const lh = parseFloat(cs.lineHeight) || fs * 1.2;
          const last = who!.getBoundingClientRect();
          // Both are measured to the line box; align the glyphs, not the leading.
          const dx = last.left - first.left;
          const dy = last.top + (lh - fs) / 2 - first.top;
          const sc = 1 + (fs / nameFs - 1) * e;
          const endSpacing = parseFloat(cs.letterSpacing) / fs || 0;
          name.style.transform = `translate(${dx * e}px, ${dy * e}px) scale(${sc})`;
          name.style.letterSpacing = `${startSpacing + (endSpacing - startSpacing) * e}em`;
          // Keep following until the hand-over, in case the header settles late.
          if (html.hasAttribute("data-preloader")) flightRaf = requestAnimationFrame(step);
        };
        flightRaf = requestAnimationFrame(step);
      };
      cancelFlight = () => cancelAnimationFrame(flightRaf);

      // The attribute, not React state, swaps the panel for the window, so
      // both change in the same frame. data-arrived stays: the header name
      // was delivered by the flight and should not play its own entrance.
      html.setAttribute("data-preloader", "lifting");
      html.setAttribute("data-arrived", "");
      setPhase("fly");
      void win.offsetWidth;
      win.style.transition = "";
      Object.assign(win.style, { left: "0px", top: "0px", width: "100vw", height: "100dvh" });
      if (landed) flight(performance.now());
      else {
        name.style.transform = "translate(0px, -24px) scale(0.92)";
        name.style.opacity = "0";
      }

      const label = win.querySelector<HTMLElement>(".pl-frame-name");
      const track = () => {
        const b = win.getBoundingClientRect();
        const size = windowSizeRef.current;
        if (size) {
          size.textContent = `${Math.round(b.width)} × ${Math.round(b.height)}`;
          // Ride the edge, but tuck inside the frame once it meets the screen's.
          size.style.top = b.bottom + 34 > innerHeight ? `${innerHeight - b.top - 30}px` : "";
        }
        if (label) label.style.bottom = b.top < 26 ? `${b.height - (26 - b.top) - 4}px` : "";
        if (html.getAttribute("data-preloader") === "lifting") raf = requestAnimationFrame(track);
      };
      raf = requestAnimationFrame(track);

      timers.push(
        window.setTimeout(() => setPhase("land"), FLY_MS),
        // The name has landed on the header's; hand over and clear the chrome.
        window.setTimeout(done, FLY_MS + 320),
      );
    };

    const finishDraw = () => {
      setPhase("type");
      timers.push(window.setTimeout(fly, TYPE_START + typingMs(NAME, PACE) + HOLD_MS));
    };

    const tick = (now: number) => {
      const stage = stageRef.current;
      eased += (target - eased) * 0.08;
      // A short pause before the drag starts, while the cursor arrives.
      const time = Math.max(0, (now - t0 - 250) / MIN_MS);
      const p = Math.min(eased + 0.002, time, 1);
      // A diagonal drag: the height opens quickly, the width follows the load.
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
      cancelFlight();
      clearTimeout(cap);
      timers.forEach(clearTimeout);
      window.removeEventListener("load", onLoad);
      // The attribute stays: in development React runs this effect twice,
      // and the second run picks the drag back up.
    };
  }, []);

  if (gone) return null;

  return (
    <div className="preloader" data-phase={phase} aria-hidden="true">
      {/* The site shows through this frame as it opens to the screen. */}
      <div ref={windowRef} className="pl-window" style={{ "--fly-ms": `${FLY_MS}ms` } as React.CSSProperties}>
        <span className="pl-frame-name">Frame 1</span>
        <i />
        <i />
        <i />
        <i />
        <span ref={windowSizeRef} className="pl-size" />
      </div>
      <div
        ref={stageRef}
        className="pl-stage"
        style={{ "--px": `${PAD_X}px`, "--py": `${PAD_Y}px`, "--fly-ms": `${FLY_MS}ms` } as React.CSSProperties}
      >
        <p ref={nameRef} className="pl-name">
          <Typed text={NAME} startMs={TYPE_START} pace={PACE} />
        </p>
        <span ref={frameRef} className="pl-frame">
          <span className="pl-frame-name">Frame 1</span>
          <i />
          <i />
          <i />
          <i />
          <span ref={sizeRef} className="pl-size">
            0 × 0
          </span>
        </span>
        <span className="pl-cursor">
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
