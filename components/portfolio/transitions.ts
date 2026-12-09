"use client";

import type { Revision } from "./compose-provider";

// The one memorable movement: a visible artifact continues into its new
// position as the lead of the composed view. Everything else settles with a
// short fade. Built on the View Transitions API, so the DOM swap itself is
// instant and interruptible; without support, or with reduced motion, the
// swap simply happens.

export type TransitionKind = "assemble" | "refine";

let running: ViewTransition | null = null;
let lastScrollAt = 0;
let interacting = 0;

if (typeof window !== "undefined") {
  window.addEventListener("scroll", () => (lastScrollAt = performance.now()), { passive: true });
}

/** Media playback and open viewers mark the visitor as busy. */
export function markInteracting(on: boolean) {
  interacting = Math.max(0, interacting + (on ? 1 : -1));
}

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * True when swapping the view now would pull the page out from under the
 * visitor: they have scrolled away to read, are playing media or using a
 * dialog, or keyboard focus is inside the content (not the composer).
 */
export function isOccupied(scrollAtSubmit: number, refinement: boolean): boolean {
  if (interacting > 0) return true;
  if (document.querySelector("[role=dialog]")) return true;
  const el = document.activeElement;
  if (el && el !== document.body && !el.closest("[data-composer]") && el.closest("[data-canvas]")) return true;
  const moved = Math.abs(window.scrollY - scrollAtSubmit);
  return refinement ? moved > 240 : window.scrollY > 640 && moved > 120;
}

function inViewport(el: Element) {
  const r = el.getBoundingClientRect();
  return r.bottom > 64 && r.top < window.innerHeight - 40 && r.width > 0;
}

function leadMediaId(rev: Revision): string | null {
  for (const m of rev.modules) {
    if (m.type === "project" && (m.presentation === "lead" || m.presentation === "recording") && m.media)
      return m.media.id;
  }
  const first = rev.modules[0];
  if (first?.type === "project" && first.media) return first.media.id;
  return null;
}

export function runTransition(kind: TransitionKind, prev: Revision | null, next: Revision, commit: () => void) {
  const canAnimate =
    typeof document !== "undefined" &&
    "startViewTransition" in document &&
    !prefersReducedMotion() &&
    performance.now() - lastScrollAt > 120;

  const toTop = () => {
    const canvas = document.querySelector("[data-canvas]");
    const top = canvas ? canvas.getBoundingClientRect().top + window.scrollY - 96 : 0;
    if (window.scrollY > top) window.scrollTo({ top: Math.max(0, top), behavior: "instant" });
  };

  if (!canAnimate) {
    commit();
    toTop();
    return;
  }

  // Only one high-emphasis transition at a time.
  running?.skipTransition();

  const named: HTMLElement[] = [];
  const name = (el: HTMLElement, n: string) => {
    el.style.viewTransitionName = n;
    named.push(el);
  };

  if (kind === "assemble") {
    const mediaId = leadMediaId(next);
    const source = mediaId
      ? Array.from(document.querySelectorAll<HTMLElement>(`[data-media-id="${CSS.escape(mediaId)}"]`)).find(inViewport)
      : undefined;
    document.documentElement.dataset.vt = source ? "assemble" : "fade";
    if (source) name(source, "lead-media");

    const t = document.startViewTransition(() => {
      for (const el of named) el.style.viewTransitionName = "";
      commit();
      toTop();
      if (source && mediaId) {
        const dest = document.querySelector<HTMLElement>(`[data-canvas] [data-lead] [data-media-id="${CSS.escape(mediaId)}"]`);
        if (dest) name(dest, "lead-media");
      }
    });
    settle(t, named);
    return;
  }

  // Refinement: retained modules keep their identity and slide to their new
  // place; changed modules fade.
  document.documentElement.dataset.vt = "refine";
  const keep = new Set(next.modules.map((m) => m.key));
  const before = prev?.modules.map((m) => m.key).filter((k) => keep.has(k)) ?? [];
  for (const key of before) {
    const el = document.querySelector<HTMLElement>(`[data-module-key="${CSS.escape(key)}"]`);
    if (el && inViewport(el)) name(el, `m-${key.replace(/[^a-z0-9-]/gi, "")}`);
  }
  const t = document.startViewTransition(() => {
    commit();
    toTop();
  });
  settle(t, named);
}

function settle(t: ViewTransition, named: HTMLElement[]) {
  running = t;
  t.finished.finally(() => {
    for (const el of named) el.style.viewTransitionName = "";
    if (running === t) running = null;
    delete document.documentElement.dataset.vt;
  });
}
