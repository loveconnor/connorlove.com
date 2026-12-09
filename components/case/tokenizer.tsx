"use client";

import * as React from "react";

const PRESETS = ["Hello, world", "café ☕", "東京で会おう", "👋🏽 hi", "Привет"];

/**
 * What “byte-lossless” means, on your own text: every character is a few
 * bytes of UTF-8, and those bytes decode back to exactly the same text.
 * This illustrates the property; it is not the tokenizer itself.
 */
export function TokenizerBytes() {
  const [text, setText] = React.useState("café ☕");
  const parts = React.useMemo(() => {
    const enc = new TextEncoder();
    const seg = typeof Intl !== "undefined" && "Segmenter" in Intl ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;
    const chars = seg ? [...seg.segment(text)].map((s) => s.segment) : [...text];
    return chars.map((c) => ({ c, bytes: [...enc.encode(c)] }));
  }, [text]);
  const total = parts.reduce((n, p) => n + p.bytes.length, 0);
  const roundTrip = React.useMemo(() => new TextDecoder().decode(new TextEncoder().encode(text)) === text, [text]);

  return (
    <div className="sig-bytes">
      <div className="sig-bytes-input">
        <input
          value={text}
          maxLength={40}
          onChange={(e) => setText(e.target.value)}
          aria-label="Text to break into bytes"
          spellCheck={false}
        />
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Examples">
          {PRESETS.map((p) => (
            <button key={p} type="button" className="sig-pill" aria-pressed={p === text} onClick={() => setText(p)}>
              {p}
            </button>
          ))}
        </div>
      </div>
      <ol className="sig-glyphs" aria-label="Characters and their bytes">
        {parts.map((p, i) => (
          <li key={i} style={{ "--n": p.bytes.length } as React.CSSProperties}>
            <span className="glyph">{p.c === " " ? "␠" : p.c}</span>
            <span className="bytes">
              {p.bytes.map((b, j) => (
                <span key={j}>{b.toString(16).toUpperCase().padStart(2, "0")}</span>
              ))}
            </span>
          </li>
        ))}
      </ol>
      <p className="sig-bytes-sum">
        <span>
          <b>{parts.length}</b> characters
        </span>
        <span>
          <b>{total}</b> bytes
        </span>
        <span data-ok={roundTrip ? "" : undefined}>{roundTrip ? "Decodes back to the same text" : "Does not round-trip"}</span>
      </p>
      <p className="t-caption muted">
        Byte-lossless means any text, in any script, maps to bytes and back without loss, so nothing is ever unknown to the
        tokenizer. This shows that property on your text; it is not the tokenizer itself.
      </p>
    </div>
  );
}
