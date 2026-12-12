"use client";

import Link from "next/link";
import { useId, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Arrow } from "@/components/composition/modules";

// ─── Color: OKLCH ramps, checked in sRGB ──────────────────────────────────

type RGB = [number, number, number];

function oklchToLinear(L: number, C: number, h: number): RGB {
  const a = C * Math.cos((h * Math.PI) / 180);
  const b = C * Math.sin((h * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

const inGamut = (c: RGB) => c.every((v) => v >= -0.0001 && v <= 1.0001);

/** The color at this lightness and hue, with chroma reduced until sRGB can show it. */
function fit(L: number, C: number, h: number): RGB {
  let rgb = oklchToLinear(L, C, h);
  if (inGamut(rgb)) return rgb;
  let lo = 0;
  let hi = C;
  for (let i = 0; i < 18; i++) {
    const mid = (lo + hi) / 2;
    const t = oklchToLinear(L, mid, h);
    if (inGamut(t)) {
      lo = mid;
      rgb = t;
    } else hi = mid;
  }
  return oklchToLinear(L, lo, h);
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const encode = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
const hex = (c: RGB) =>
  "#" +
  c
    .map((v) =>
      Math.round(encode(clamp01(v)) * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");
const luminance = (c: RGB) => 0.2126 * clamp01(c[0]) + 0.7152 * clamp01(c[1]) + 0.0722 * clamp01(c[2]);
const contrast = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const LIGHT = [0.975, 0.94, 0.885, 0.81, 0.72, 0.635, 0.55, 0.475, 0.4, 0.33, 0.265];
const CHROMA = [0.12, 0.28, 0.52, 0.78, 0.94, 1, 0.96, 0.86, 0.74, 0.62, 0.5];

type Swatch = { step: number; hex: string; on: "#ffffff" | "#111111"; ratio: number };

function ramp(hue: number, chroma: number): Swatch[] {
  return STEPS.map((step, i) => {
    const c = fit(LIGHT[i], chroma * CHROMA[i], hue);
    const Y = luminance(c);
    const white = contrast(Y, 1);
    const black = contrast(Y, luminance([0.0056, 0.0056, 0.0056]));
    return white >= black
      ? { step, hex: hex(c), on: "#ffffff", ratio: white }
      : { step, hex: hex(c), on: "#111111", ratio: black };
  });
}

// ─── The bench ────────────────────────────────────────────────────────────

const TABS = [
  { id: "type", label: "Type", tool: "Ternive", href: "/projects/ternive" },
  { id: "color", label: "Color", tool: "Clove Colors", href: "/projects/clove-colors" },
  { id: "ui", label: "Components", tool: "HonestUI", href: "/projects/honestui" },
] as const;
type Tab = (typeof TABS)[number]["id"];

const WEIGHTS: Record<number, string> = { 300: "Light", 400: "Regular", 500: "Medium", 600: "Semibold", 700: "Bold", 800: "ExtraBold", 900: "Black" };
const DENSITY = [
  { id: "compact", label: "Compact", h: 32, pad: 12, gap: 10 },
  { id: "regular", label: "Regular", h: 38, pad: 16, gap: 14 },
  { id: "roomy", label: "Roomy", h: 46, pad: 20, gap: 18 },
] as const;

const num = (v: number | readonly number[]) => (Array.isArray(v) ? v[0] : (v as number));

export function Workbench() {
  const uid = useId();
  const [tab, setTab] = useState<Tab>("type");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Type
  const [text, setText] = useState("Good interfaces, honest code.");
  const [weight, setWeight] = useState(500);
  const [size, setSize] = useState(64);
  const [italic, setItalic] = useState(false);

  // Color
  const [hue, setHue] = useState(255);
  const [chroma, setChroma] = useState(0.15);
  const swatches = useMemo(() => ramp(hue, chroma), [hue, chroma]);
  const [copied, setCopied] = useState<string | null>(null);
  const accent = swatches[6];

  // Components
  const [radius, setRadius] = useState(12);
  const [density, setDensity] = useState<(typeof DENSITY)[number]["id"]>("regular");
  const d = DENSITY.find((x) => x.id === density)!;

  const current = TABS.find((t) => t.id === tab)!;

  function onTabKey(e: React.KeyboardEvent, i: number) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const n = (i + (e.key === "ArrowRight" ? 1 : TABS.length - 1)) % TABS.length;
    setTab(TABS[n].id);
    tabRefs.current[n]?.focus();
  }

  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(value);
      setTimeout(() => setCopied((c) => (c === value ? null : c)), 1400);
    } catch {
      /* Clipboard can be refused; the value is still on screen. */
    }
  }

  return (
    <div className="wb">
      <div className="wb-bar">
        <div className="wb-tabs" role="tablist" aria-label="Tools">
          {TABS.map((t, i) => (
            <button
              key={t.id}
              type="button"
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              role="tab"
              id={`${uid}-tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls={`${uid}-panel`}
              tabIndex={tab === t.id ? 0 : -1}
              className="wb-tab"
              onClick={() => setTab(t.id)}
              onKeyDown={(e) => onTabKey(e, i)}
            >
              <span className="wb-tab-no" aria-hidden="true">
                0{i + 1}
              </span>
              {t.label}
            </button>
          ))}
        </div>
        <Link className="wb-tool" href={current.href}>
          Built with {current.tool} <Arrow />
        </Link>
      </div>

      <div
        className="wb-panel"
        role="tabpanel"
        id={`${uid}-panel`}
        aria-labelledby={`${uid}-tab-${tab}`}
        data-tab={tab}
        key={tab}
      >
        {tab === "type" && (
          <div className="wb-type">
            <textarea
              className="wb-specimen"
              value={text}
              onChange={(e) => setText(e.target.value)}
              spellCheck={false}
              aria-label="Type something to set it in Ternive"
              style={{ fontWeight: weight, fontSize: `min(${size}px, 13vw)`, fontStyle: italic ? "italic" : "normal" } as React.CSSProperties}
            />
            <div className="wb-controls">
              <label className="wb-control">
                <span className="wb-control-head">
                  Weight <output>{WEIGHTS[weight]}</output>
                </span>
                <Slider
                  size="small"
                  min={300}
                  max={900}
                  step={100}
                  value={weight}
                  onValueChange={(v) => setWeight(num(v))}
                  getAriaLabel={() => "Weight"}
                  getAriaValueText={(_, v) => WEIGHTS[v] ?? String(v)}
                />
              </label>
              <label className="wb-control">
                <span className="wb-control-head">
                  Size <output>{size}px</output>
                </span>
                <Slider
                  size="small"
                  min={28}
                  max={112}
                  step={1}
                  value={size}
                  onValueChange={(v) => setSize(num(v))}
                  getAriaLabel={() => "Size"}
                />
              </label>
              <Button
                variant={italic ? "default" : "secondary"}
                aria-pressed={italic}
                className="wb-italic"
                onClick={() => setItalic((x) => !x)}
              >
                <em>Italic</em>
              </Button>
            </div>
            <p className="wb-note">Type into the line above. Seven weights, each with an italic.</p>
          </div>
        )}

        {tab === "color" && (
          <div className="wb-color">
            <ol className="wb-ramp" aria-label="Generated ramp">
              {swatches.map((s) => (
                <li key={s.step}>
                  <button
                    type="button"
                    className="wb-swatch"
                    style={{ background: s.hex, color: s.on }}
                    onClick={() => copy(s.hex)}
                    aria-label={`${s.step}, ${s.hex}, contrast ${s.ratio.toFixed(1)} to 1. Copy`}
                  >
                    <span className="wb-step">{s.step}</span>
                    <span className="wb-hex">{copied === s.hex ? "Copied" : s.hex}</span>
                    <span className="wb-ratio">
                      {s.ratio.toFixed(1)}
                      {s.ratio >= 7 ? " AAA" : s.ratio >= 4.5 ? " AA" : ""}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="wb-controls">
              <label className="wb-control">
                <span className="wb-control-head">
                  Hue <output>{hue}°</output>
                </span>
                <Slider
                  size="small"
                  min={0}
                  max={360}
                  step={1}
                  value={hue}
                  onValueChange={(v) => setHue(num(v))}
                  getAriaLabel={() => "Hue"}
                  className="wb-hue"
                />
              </label>
              <label className="wb-control">
                <span className="wb-control-head">
                  Chroma <output>{chroma.toFixed(2)}</output>
                </span>
                <Slider
                  size="small"
                  min={0}
                  max={0.3}
                  step={0.01}
                  value={chroma}
                  onValueChange={(v) => setChroma(num(v))}
                  getAriaLabel={() => "Chroma"}
                />
              </label>
            </div>
            <p className="wb-note">
              Eleven steps in OKLCH, each checked against white or near-black text for WCAG contrast. Click a step to
              copy it.
            </p>
          </div>
        )}

        {tab === "ui" && (
          <div className="wb-ui">
            <div
              className="wb-demo"
              style={
                {
                  "--demo-r": `${radius}px`,
                  "--demo-h": `${d.h}px`,
                  "--demo-pad": `${d.pad}px`,
                  "--demo-gap": `${d.gap}px`,
                  "--demo-accent": accent.hex,
                  "--demo-on": accent.on,
                } as React.CSSProperties
              }
            >
              <div className="wb-demo-card">
                <p className="wb-demo-title">New project</p>
                <p className="wb-demo-sub">Every control below follows the same two settings.</p>
                <span className="wb-demo-field" aria-hidden="true">
                  Project name
                </span>
                <span className="wb-demo-check" aria-hidden="true">
                  <span className="wb-demo-box" />
                  Share with the team
                </span>
                <div className="wb-demo-actions" aria-hidden="true">
                  <span className="wb-demo-btn is-quiet">Cancel</span>
                  <span className="wb-demo-btn">Create</span>
                </div>
              </div>
            </div>
            <div className="wb-controls">
              <label className="wb-control">
                <span className="wb-control-head">
                  Radius <output>{radius}px</output>
                </span>
                <Slider
                  size="small"
                  min={0}
                  max={22}
                  step={1}
                  value={radius}
                  onValueChange={(v) => setRadius(num(v))}
                  getAriaLabel={() => "Radius"}
                />
              </label>
              <div className="wb-control" role="group" aria-label="Density">
                <span className="wb-control-head">Density</span>
                <div className="wb-seg">
                  {DENSITY.map((x) => (
                    <Button
                      key={x.id}
                      size="sm"
                      variant={density === x.id ? "secondary" : "ghost"}
                      aria-pressed={density === x.id}
                      onClick={() => setDensity(x.id)}
                    >
                      {x.label}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
            <p className="wb-note">
              The accent is step 600 from the Color tab. Pick a radius and density, and everything follows.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
