"use client";

import * as React from "react";

/** Digits roll to a new value, one column per digit. Reduced motion swaps. */
export function RollingNumber({ value, className }: { value: number; className?: string }) {
  const digits = String(Math.max(0, Math.round(value))).split("");
  return (
    <span className={["rolling", className].filter(Boolean).join(" ")} aria-label={String(value)} role="img">
      {digits.map((d, i) => (
        <span key={digits.length - i} className="rolling-col" aria-hidden="true">
          <span className="rolling-track" style={{ transform: `translateY(${-Number(d) * 10}%)` }}>
            {"0123456789".split("").map((n) => (
              <span key={n}>{n}</span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}
