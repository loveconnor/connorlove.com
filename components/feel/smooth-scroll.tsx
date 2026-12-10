"use client";

import * as React from "react";
import Lenis from "lenis";

let instance: Lenis | null = null;
let held = false;

/** Holds the page still (the preloader is up) and lets it go again. */
export function holdScroll(on: boolean) {
  held = on;
  if (!instance) return;
  if (on) instance.stop();
  else instance.start();
}

/** Glides to an element, through the smooth scroller when it is running. */
export function glideTo(el: HTMLElement, offset = -80) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // A number, not the element: Lenis would add scroll margins on top of ours.
  if (instance) instance.scrollTo(el.getBoundingClientRect().top + window.scrollY + offset, { duration: 1.1 });
  else el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}

/** Glides back to the top of the page. */
export function glideTop() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (instance) instance.scrollTo(0, { duration: 1.2, force: true });
  else window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
}

/** Jumps without animation, and stops any glide already in flight. */
export function jumpTo(top: number) {
  if (instance) instance.scrollTo(top, { immediate: true, force: true });
  else window.scrollTo({ top, behavior: "instant" });
}

/**
 * A light, eased wheel scroll for the whole site. Touch scrolling stays
 * native; nested scroll areas (the sidebar, text fields, dialogs) scroll on
 * their own; reduced-motion users get plain scrolling.
 */
export function SmoothScroll() {
  React.useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({
      lerp: 0.11,
      wheelMultiplier: 1,
      smoothWheel: true,
      syncTouch: false,
      autoRaf: true,
      allowNestedScroll: true,
      stopInertiaOnNavigate: true,
      // Only dialogs opt out. Text fields stay in the glide: one that
      // actually overflows still scrolls itself (allowNestedScroll), and
      // excluding them all made the page jump whenever the pointer crossed
      // the docked composer or the contact letter mid-scroll.
      prevent: (node) => !!node.closest?.("dialog, [role='dialog'], .agent-view"),
    });
    instance = lenis;
    if (held) lenis.stop();
    return () => {
      instance = null;
      lenis.destroy();
    };
  }, []);
  return null;
}
