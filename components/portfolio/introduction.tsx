"use client";

import { useRef, type PointerEvent } from "react";
import Link from "next/link";
import { useCompose } from "./compose-provider";

// Draw the word in one grid so each letter shares a baseline and pixel size.
const letters = [
  "M0 0h2v5h1V4h4v1h1v1h1v6H8v1H7v1H3v-1H2v1H0z M2 7v4h1v1h3v-1h1V7H6V6H3v1z",
  "M11 4h2v7h1v1h3v-1h1V4h2v10h-2v-1h-1v1h-4v-1h-1v-1h-1z",
  "M22 0h2v2h-2z M22 4h2v10h-2z",
  "M26 0h2v14h-2z",
  "M37 0h2v14h-2v-1h-1v1h-4v-1h-1v-1h-1V6h1V5h1V4h4v1h1z M32 7v4h1v1h3v-1h1V7h-1V6h-3v1z",
  "M41 11h3v3h-3z",
];

// Hit areas span the counters and gaps, so skating across a letter plays it once.
const edges = [0, 10, 21, 25, 29, 40, 44];
const tops = [0, 4, 0, 0, 0, 11];

function DesignWord() {
  const { submit } = useCompose();
  const layer = useRef<HTMLSpanElement>(null);
  const drag = useRef<{ id: number; x: number; y: number; w: number; h: number } | null>(null);

  function grab(event: PointerEvent<HTMLElement>, corner: number) {
    if (event.button !== 0 || drag.current) return;
    const el = layer.current!;
    const frame = event.currentTarget.parentElement!;
    event.currentTarget.setPointerCapture(event.pointerId);
    el.style.animation = "none";
    el.dataset.resizing = "";
    el.style.transformOrigin = `${corner % 2 ? "-.085em" : "calc(100% + .11em)"} ${corner < 2 ? "calc(100% + .145em)" : "-.03em"}`;
    drag.current = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      w: frame.offsetWidth * (corner % 2 ? 1 : -1),
      h: frame.offsetHeight * (corner < 2 ? -1 : 1),
    };
  }

  function resize(event: PointerEvent<HTMLElement>) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    const x = Math.max(.6, Math.min(1.08, 1 + (event.clientX - start.x) / start.w));
    const y = Math.max(.6, Math.min(1.15, 1 + (event.clientY - start.y) / start.h));
    const el = layer.current!;
    el.style.transform = `scale(${x}, ${y})`;
    el.style.setProperty("--unsquish", `scale(${1 / x}, ${1 / y})`);
    el.dataset.size = `${Math.round(Math.abs(start.w * x))} × ${Math.round(Math.abs(start.h * y))}`;
  }

  function release(event: PointerEvent<HTMLElement>) {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    const el = layer.current!;
    delete el.dataset.resizing;
    delete el.dataset.size;
    el.style.removeProperty("transform");
    el.style.removeProperty("--unsquish");
  }

  return (
    <span className="design-layer" ref={layer}>
      <button type="button" className="design-word" title="Show my design work"
        onClick={() => submit("Show me the design.")}>
        design
      </button>
      <span className="word-frame" aria-hidden="true">
        {[0, 1, 2, 3].map(corner => (
          <i key={corner} title="Drag to resize" onPointerDown={e => grab(e, corner)}
            onPointerMove={resize} onLostPointerCapture={release} />
        ))}
        <span className="word-pointer">
          <svg viewBox="0 0 24 26" fill="currentColor">
            <path d="M2 24 8 2 12 13 22 17Z" stroke="var(--page)" strokeWidth="2" strokeLinejoin="round" />
          </svg>
          <span>Connor</span>
        </span>
      </span>
    </span>
  );
}

export function Introduction() {
  const { submit } = useCompose();

  return (
    <>
      <h1 className="opening-title" id="ask-title">
        <span>
          I{" "}
          <DesignWord />
        </span>{" "}
        <span>
          and{" "}
          <button
            type="button"
            className="build-word"
            aria-label="build"
            title="Explore my engineering work"
            onClick={() => submit("Go into the engineering.")}
          >
            <svg viewBox="0 0 44 14" fill="currentColor" fillRule="evenodd" aria-hidden="true">
              {letters.map((d, i) => (
                <g key={d} style={{ animationDelay: `${460 + i * 95}ms` }}>
                  <rect x={edges[i]} width={edges[i + 1] - edges[i]} height="14" fill="transparent" />
                  <path d={d} />
                  <g transform={`translate(${i === 4 ? 37 : edges[i] + 1} ${tops[i]})`}>
                    <rect width="1" height="1" />
                    <rect width="1" height="1" />
                    <rect width="1" height="1" />
                  </g>
                </g>
              ))}
            </svg>
          </button>
        </span>
      </h1>
      <p className="intro">
        I’m <Link href="/about">Connor Love</Link>, a computer science student at Ohio State. I drew a typeface, made a color tool, and built the controls you’re using here.
      </p>
    </>
  );
}
