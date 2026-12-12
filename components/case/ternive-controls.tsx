"use client";

import { useState } from "react";
import { Toggle } from "./toggle";

export function KerningProof() {
  const [kern, setKern] = useState(true);
  return (
    <div className="proof-sheet proof-kern">
      <div className="proof-label">
        <Toggle label="Kerning" on={kern} onChange={setKern} />
        <span>{kern ? "−69" : "0"} units</span>
      </div>
      <p style={{ fontKerning: kern ? "normal" : "none" }}>Ternive</p>
    </div>
  );
}

export function OpticalProof() {
  const [size, setSize] = useState(72);
  return (
    <div className="proof-sheet proof-optical">
      <div className="proof-label">Text <span>9 pt</span></div>
      <p style={{ fontVariationSettings: '"opsz" 9' }}>motion</p>
      <label className="proof-label">
        Optical size
        <input type="range" min={9} max={72} value={size} onChange={e => setSize(+e.target.value)} aria-valuetext={`${size} points`} />
        <output>{size} pt</output>
      </label>
      <p style={{ fontVariationSettings: `"opsz" ${size}` }}>motion</p>
    </div>
  );
}

export function FigureProof() {
  const [weight, setWeight] = useState(450);
  return (
    <div className="proof-sheet">
      <label className="proof-label">
        Weight
        <input type="range" min={300} max={900} value={weight} onChange={e => setWeight(+e.target.value)} />
        <output>{weight}</output>
      </label>
      <div className="proof-pair">
        {(["proportional-nums", "tabular-nums"] as const).map((mode) => (
          <div key={mode}>
            <div className="proof-label">{mode === "tabular-nums" ? "Tabular" : "Proportional"}</div>
            <p style={{ fontWeight: weight, fontVariantNumeric: mode }}>111111<br />808208<br />371924</p>
          </div>
        ))}
      </div>
    </div>
  );
}
