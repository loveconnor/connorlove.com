"use client";

import * as React from "react";

// Recorded from the Compare view at tokenizer.connorlove.com. Each array
// holds its displayed token pieces, including split UTF-8 sequences.
const SAMPLES = new Map<string, [string[], string[]]>([
  ["unbelievable", [["unbelievable"], ["un", "bel", "ievable"]]],
  ["café ☕", [["café", "·", "☕"], ["caf", "é", "·", "☕"]]],
  ["東京で会おう", [["東京", "で", "会", "お�", "�"], ["東京", "で", "会", "おう"]]],
  ["👋🏽 hi", [["👋🏽", " hi"], ["👋", "🏽", " hi"]]],
  ["Привет", [["При", "вет"], ["Привет"]]],
  ["Hello, world", [["Hello", ",", " world"], ["Hello", ",", " world"]]],
]);

function characterBytes(text: string) {
  const enc = new TextEncoder();
  const seg = typeof Intl !== "undefined" && "Segmenter" in Intl ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;
  const chars = seg ? [...seg.segment(text)].map((s) => s.segment) : [...text];
  return chars.map((c) => ({ c, bytes: [...enc.encode(c)] }));
}

/**
 * What “byte-lossless” means, on your own text: every character is a few
 * bytes of UTF-8, and those bytes decode back to exactly the same text.
 * This illustrates the property; it is not the tokenizer itself.
 */
export function TokenizerBytes() {
  const [showTool, setShowTool] = React.useState(false);
  const [text, setText] = React.useState("unbelievable");
  const sample = SAMPLES.get(text);
  const parts = characterBytes(text);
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
          {[...SAMPLES.keys()].map((p) => (
            <button key={p} type="button" className="sig-pill" aria-pressed={p === text} onClick={() => setText(p)}>
              {p}
            </button>
          ))}
        </div>
      </div>
      {sample && (
        <div className="token-pair" aria-live="polite">
          {sample.flat().some(piece => piece.includes("�")) && <p className="t-caption muted">� marks a character split across tokens. The bytes still decode together.</p>}
          {sample.map((pieces, index) => (
            <div key={index}>
              <span>{index ? "Google" : "Connor’s Tokenizer"}</span>
              <div>{pieces.map((piece, i) => <code key={i}>{piece}</code>)}</div>
              <span>{pieces.length} {pieces.length === 1 ? "token" : "tokens"}</span>
            </div>
          ))}
        </div>
      )}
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
        Examples show recorded splits. The byte view updates as you type.
      </p>
      <div className="flex flex-wrap items-center gap-4">
        <button type="button" className="sig-pill" aria-expanded={showTool} aria-controls="full-tokenizer"
          onClick={() => setShowTool(!showTool)}>
          {showTool ? "Close comparison" : "Try all ten tokenizers"}
        </button>
        <a className="t-caption muted underline underline-offset-4" href="https://tokenizer.connorlove.com" target="_blank" rel="noreferrer">Open in a new tab ↗</a>
      </div>
      <div id="full-tokenizer" hidden={!showTool}>
        {showTool && (
          <iframe title="Live comparison of ten tokenizers" src="https://tokenizer.connorlove.com"
            className="w-full rounded-2xl border-0 h-[75dvh]" />
        )}
      </div>
    </div>
  );
}
