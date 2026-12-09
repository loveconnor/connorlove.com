"use client";

import { glideTo } from "@/components/feel/smooth-scroll";
import * as React from "react";

/** A hairline across the top of the window that fills as you read. */
export function ReadingProgress() {
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const article = document.querySelector<HTMLElement>(".prose");
    if (!article) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = article.getBoundingClientRect();
      const total = r.height - window.innerHeight * 0.6;
      const p = Math.min(1, Math.max(0, (-r.top + window.innerHeight * 0.25) / Math.max(1, total)));
      ref.current?.style.setProperty("--p", String(p));
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      cancelAnimationFrame(raf);
    };
  }, []);
  return <div ref={ref} className="read-progress" aria-hidden="true" />;
}

/** The essay's headings, with the one you are reading marked. */
export function Contents({ items }: { items: { id: string; text: string }[] }) {
  const [active, setActive] = React.useState<string | null>(null);
  React.useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((x): x is HTMLElement => !!x);
    const onScroll = () => {
      let cur: string | null = null;
      for (const el of els) if (el.getBoundingClientRect().top < window.innerHeight * 0.35) cur = el.id;
      setActive(cur);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [items]);
  if (!items.length) return null;
  const at = active ? items.findIndex((i) => i.id === active) : -1;
  return (
    <nav className="toc" aria-label="Contents">
      <p className="toc-label">
        Contents
        <span>
          {Math.max(0, at + 1)}/{items.length}
        </span>
      </p>
      <ol style={{ "--fill": at < 0 ? 0 : (at + 0.5) / items.length } as React.CSSProperties}>
        {items.map((i, n) => (
          <li key={i.id} data-passed={n <= at ? "" : undefined}>
            <a
              href={`#${i.id}`}
              aria-current={active === i.id ? "location" : undefined}
              title={i.text}
              onClick={(e) => {
                const el = document.getElementById(i.id);
                if (!el) return;
                e.preventDefault();
                glideTo(el, -96);
                history.replaceState(null, "", `#${i.id}`);
              }}
            >
              {i.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
