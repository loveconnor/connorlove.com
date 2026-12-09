"use client";

import { useEffect, useRef } from "react";

const SKIP = new Set(["HTML", "BODY", "MAIN", "svg", "path", "g", "circle", "line", "rect"]);

/**
 * The inspect theme's overlay: whatever the pointer rests on is outlined
 * like a browser's element inspector, with its margin, padding, tag, and
 * size, and marked on rulers along the top and left edges. The outline
 * appears only while the inspect look is on, and only for a mouse.
 */
export function InspectOverlay() {
  const root = useRef<HTMLDivElement>(null);
  const rulers = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    const [margin, border, padding] = Array.from(el.children) as HTMLElement[];
    const tag = border.querySelector(".ix-tag") as HTMLElement;
    let target: Element | null = null;
    let raf = 0;

    // Rulers: numbers every 100px. The top one counts the viewport, the
    // left one the page, so it moves with the scroll.
    const rx = rulers.current!.querySelector(".ix-rx-n") as HTMLElement;
    const ry = rulers.current!.querySelector(".ix-ry-n") as HTMLElement;
    const bx = rulers.current!.querySelector(".ix-rx-band") as HTMLElement;
    const by = rulers.current!.querySelector(".ix-ry-band") as HTMLElement;
    const numbers = () => {
      rx.innerHTML = Array.from({ length: Math.ceil(innerWidth / 100) + 1 }, (_, i) => `<span style="left:${i * 100}px">${i * 100}</span>`).join("");
    };
    const scrollNumbers = () => {
      const y = scrollY;
      const first = Math.floor(y / 100) * 100;
      ry.style.transform = `translateY(${first - y}px)`;
      ry.innerHTML = Array.from({ length: Math.ceil(innerHeight / 100) + 2 }, (_, i) => `<span style="top:${i * 100}px">${first + i * 100}</span>`).join("");
    };
    numbers();
    scrollNumbers();

    const on = () => document.documentElement.getAttribute("data-look") === "grid" && matchMedia("(pointer: fine)").matches;

    const draw = () => {
      raf = 0;
      scrollNumbers();
      if (!target || !on() || !target.isConnected) {
        el.hidden = true;
        bx.hidden = by.hidden = true;
        return;
      }
      const r = target.getBoundingClientRect();
      bx.hidden = by.hidden = false;
      Object.assign(bx.style, { left: `${r.left}px`, width: `${r.width}px` });
      Object.assign(by.style, { top: `${r.top}px`, height: `${r.height}px` });
      const cs = getComputedStyle(target);
      const n = (v: string) => parseFloat(v) || 0;
      const m = [n(cs.marginTop), n(cs.marginRight), n(cs.marginBottom), n(cs.marginLeft)];
      const p = [n(cs.paddingTop), n(cs.paddingRight), n(cs.paddingBottom), n(cs.paddingLeft)];
      el.hidden = false;
      Object.assign(border.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
      Object.assign(padding.style, {
        left: `${r.left}px`,
        top: `${r.top}px`,
        width: `${r.width}px`,
        height: `${r.height}px`,
        borderWidth: p.map((v) => `${v}px`).join(" "),
      });
      Object.assign(margin.style, {
        left: `${r.left - m[3]}px`,
        top: `${r.top - m[0]}px`,
        width: `${r.width + m[1] + m[3]}px`,
        height: `${r.height + m[0] + m[2]}px`,
        borderWidth: m.map((v) => `${Math.max(0, v)}px`).join(" "),
      });
      const cls = typeof target.className === "string" ? target.className.trim().split(/\s+/)[0] : "";
      tag.textContent = `${target.tagName.toLowerCase()}${cls ? "." + cls : ""}  ${Math.round(r.width)} × ${Math.round(r.height)}`;
      tag.dataset.below = r.top < 90 ? "" : undefined;
      if (r.top >= 90) delete tag.dataset.below;
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      let t = e.target as Element | null;
      while (t && (SKIP.has(t.tagName) || t.classList?.contains("wrap") || t.classList?.contains("canvas"))) {
        if (t.tagName === "svg" || t.tagName === "path" || t.tagName === "g") t = t.parentElement;
        else {
          t = null;
          break;
        }
      }
      if (t !== target) {
        target = t;
        schedule();
      }
    };
    const leave = () => {
      target = null;
      schedule();
    };

    addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    addEventListener("scroll", schedule, { passive: true });
    const resize = () => {
      numbers();
      schedule();
    };
    addEventListener("resize", resize);
    return () => {
      removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      removeEventListener("scroll", schedule);
      removeEventListener("resize", resize);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
    <div ref={rulers} className="ix-rulers" aria-hidden="true">
      <div className="ix-rx">
        <div className="ix-rx-n" />
        <div className="ix-rx-band" hidden />
      </div>
      <div className="ix-ry">
        <div className="ix-ry-n" />
        <div className="ix-ry-band" hidden />
      </div>
      <div className="ix-corner" />
    </div>
    <div ref={root} className="ix" hidden aria-hidden="true">
      <div className="ix-margin" />
      <div className="ix-border">
        <span className="ix-tag" />
      </div>
      <div className="ix-padding" />
    </div>
    </>
  );
}
