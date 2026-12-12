"use client";

import * as React from "react";

// A sketch of the idea behind Clove Colors, not its algorithm: one base
// color becomes a ramp of even lightness steps, and every step is checked
// against white and black text with the WCAG contrast formula.

type RGB = [number, number, number];

function hexToRgb(hex: string): RGB {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
const toLin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGam = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

function rgbToOklch([r, g, b]: RGB) {
  const [R, G, B] = [toLin(r), toLin(g), toLin(b)];
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { L, C: Math.hypot(a, bb), H: Math.atan2(bb, a) };
}

function oklchToRgb(L: number, C: number, H: number): RGB | null {
  const a = C * Math.cos(H);
  const b = C * Math.sin(H);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb: RGB = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  if (rgb.some((c) => c < -0.0005 || c > 1.0005)) return null;
  return rgb.map((c) => toGam(Math.min(1, Math.max(0, c)))) as RGB;
}

/** Lower the chroma until the color fits in sRGB. */
function fit(L: number, C: number, H: number): RGB {
  for (let c = C; c >= 0; c -= 0.004) {
    const rgb = oklchToRgb(L, c, H);
    if (rgb) return rgb;
  }
  return oklchToRgb(L, 0, H)!;
}

const hex = (rgb: RGB) => "#" + rgb.map((c) => Math.round(c * 255).toString(16).padStart(2, "0")).join("");
const lum = (rgb: RGB) => 0.2126 * toLin(rgb[0]) + 0.7152 * toLin(rgb[1]) + 0.0722 * toLin(rgb[2]);
const ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const LIGHT = [0.975, 0.94, 0.88, 0.8, 0.71, 0.62, 0.53, 0.45, 0.37, 0.29, 0.22];
const PRESETS = ["#2457d6", "#d4622a", "#3f7a5a", "#b3261e", "#7a4fd1"];

export function CloveRamp() {
  const [base, setBase] = React.useState("#3f7a5a");
  const ramp = React.useMemo(() => {
    const { C, H } = rgbToOklch(hexToRgb(base));
    return STEPS.map((step, i) => {
      // Chroma peaks in the middle of the ramp and eases off at both ends.
      const t = 1 - Math.abs(i - 5) / 6;
      const rgb = fit(LIGHT[i], C * (0.35 + 0.65 * t), H);
      const L = lum(rgb);
      return { step, hex: hex(rgb), onWhite: ratio(L, 1), onBlack: ratio(L, 0) };
    });
  }, [base]);

  return (
    <div className="sig-clove">
      <div className="sig-clove-pick">
        <label className="sig-color">
          <input type="color" value={base} onChange={(e) => setBase(e.target.value)} aria-label="Base color" />
          <span>{base.toUpperCase()}</span>
        </label>
        <div className="flex gap-2" role="group" aria-label="Starting colors">
          {PRESETS.map((p) => (
            <button
              key={p}
              type="button"
              className="sig-chip-swatch"
              style={{ background: p }}
              aria-label={`Use ${p}`}
              aria-pressed={p === base}
              onClick={() => setBase(p)}
            />
          ))}
        </div>
      </div>
      <div className="palette-preview" style={{ background: ramp[1].hex, color: ramp[9].hex }}>
        <span>Project files</span>
        <span style={{ background: ramp[8].hex, color: ramp[0].hex }}>Shared</span>
        <span style={{ background: ramp[2].hex }}>
          <span style={{ background: ramp[7].hex }} />
        </span>
        <span>6 of 8 files synced</span>
      </div>
      <ol className="sig-ramp">
        {ramp.map((s) => {
          const text = s.onWhite >= s.onBlack ? "#ffffff" : "#000000";
          const r = Math.max(s.onWhite, s.onBlack);
          return (
            <li key={s.step} style={{ background: s.hex, color: text }}>
              <span className="step">{s.step}</span>
              <span className="hex">{s.hex}</span>
              <span className="aa" title={`${r.toFixed(2)}:1 with ${text === "#ffffff" ? "white" : "black"} text`}>
                {r >= 4.5 ? "AA" : r >= 3 ? "AA large" : "—"} {r.toFixed(1)}
              </span>
            </li>
          );
        })}
      </ol>
      <p className="t-caption muted">
        This simplified demo uses even lightness steps in OKLCH. Each swatch shows the higher contrast ratio for black or white text.
      </p>
    </div>
  );
}
