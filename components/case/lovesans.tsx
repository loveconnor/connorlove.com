"use client";

import * as React from "react";
import { Segments, Toggle } from "./toggle";

const WEIGHTS = [
  { value: "300", label: "Light" },
  { value: "400", label: "Regular" },
  { value: "500", label: "Medium" },
  { value: "600", label: "Semibold" },
  { value: "700", label: "Bold" },
] as const;
type W = (typeof WEIGHTS)[number]["value"];

/** LoveSans itself, set live: type over it, change the weight and slant. */
export function LoveSansSpecimen() {
  const [weight, setWeight] = React.useState<W>("600");
  const [italic, setItalic] = React.useState(false);
  const [size, setSize] = React.useState(72);

  return (
    <div className="sig-type">
      <div className="sig-type-controls">
        <Segments label="Weight" value={weight} options={[...WEIGHTS]} onChange={setWeight} />
        <Toggle label="Italic" on={italic} onChange={setItalic} />
        <label className="sig-range">
          <span>Size</span>
          <input type="range" min={32} max={128} value={size} onChange={(e) => setSize(+e.target.value)} />
          <span className="tabular-nums">{size}px</span>
        </label>
      </div>
      <p
        className="sig-type-line"
        role="textbox"
        contentEditable="plaintext-only"
        suppressContentEditableWarning
        spellCheck={false}
        aria-label="Sample text in LoveSans. Editable."
        style={{ fontWeight: +weight, fontStyle: italic ? "italic" : "normal", "--size": `${size}px` } as React.CSSProperties}
      >
        Good type disappears into the interface.
      </p>
      <div className="type-row" style={{ fontWeight: +weight, fontStyle: italic ? "italic" : "normal" }}>
        <span>Interface text</span><span>Invoice 0018</span><span>$1,284.50</span>
      </div>
      <ol className="sig-type-weights" aria-label="The five weights">
        {WEIGHTS.map((w) => (
          <li key={w.value}>
            <button type="button" aria-pressed={w.value === weight} onClick={() => setWeight(w.value)}>
              <span className="aa" style={{ fontWeight: +w.value, fontStyle: italic ? "italic" : "normal" }}>
                Aa
              </span>
              <span className="name">{w.label}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className="sig-type-glyphs" aria-hidden="true" style={{ fontStyle: italic ? "italic" : "normal" }}>
        ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789 &amp;@?!%
      </p>
    </div>
  );
}
