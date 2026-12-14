"use client";

import * as React from "react";
import { Select } from "@/components/ui/select";
import { Segments, Toggle } from "./toggle";

const WEIGHTS = [
  { value: "300", label: "Light" },
  { value: "400", label: "Regular" },
  { value: "500", label: "Medium" },
  { value: "600", label: "Semibold" },
  { value: "700", label: "Bold" },
  { value: "800", label: "ExtraBold" },
  { value: "900", label: "Black" },
] as const;
type W = (typeof WEIGHTS)[number]["value"];

/** Ternive itself, set live: type over it, change the weight and slant. */
export function TerniveSpecimen({ inline = false }: { inline?: boolean }) {
  const [family, setFamily] = React.useState("Ternive");
  const mono = family === "Ternive Mono";
  const weights = mono ? WEIGHTS.slice(0, -1) : WEIGHTS;
  const [preferredWeight, setWeight] = React.useState<W>("600");
  const weight = mono && preferredWeight === "900" ? "800" : preferredWeight;
  const [italic, setItalic] = React.useState(false);
  const [preferredSize, setPreferredSize] = React.useState(72);
  const [maxSize, setMaxSize] = React.useState(128);
  const specimen = React.useRef<HTMLDivElement>(null);
  const size = Math.min(preferredSize, maxSize);

  React.useLayoutEffect(() => {
    const el = specimen.current;
    if (!el) return;
    // Leave enough room for a short word even on the narrowest phones.
    const update = () => {
      // Ten fixed-width cells for “Everything”, plus the sample’s side padding.
      const width = mono ? el.clientWidth - 2 * Math.max(16, Math.min(32, el.clientWidth * 0.03)) : el.clientWidth;
      setMaxSize(Math.max(32, Math.min(128, Math.floor(width / 6))));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [inline, mono]);

  const sample = (
    <p
      className="sig-type-line"
      role="textbox"
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      spellCheck={false}
      aria-label={`Sample text in ${family}. Editable.`}
      style={{ fontWeight: +weight, fontStyle: italic ? "italic" : "normal", "--size": `${size}px` } as React.CSSProperties}
    >
      {inline ? "Form & feeling" : "Everything in place."}
    </p>
  );

  const weightSelect = (
    <div className="sig-weight-picker">
      <Select items={weights} value={weight} onValueChange={(value) => {
        const option = weights.find((w) => w.value === value);
        if (option) setWeight(option.value);
      }}>
        <Select.Trigger aria-label="Weight" className="w-36 min-h-10">
          <Select.Value />
        </Select.Trigger>
        <Select.Content>
          {weights.map(({ value, label }) => (
            <Select.Item key={value} value={value}>{label}</Select.Item>
          ))}
        </Select.Content>
      </Select>
    </div>
  );

  if (inline) {
    return (
      <div className="sig-type type-preview">
        <div className="demo-label"><span>Aa</span><span>Type to edit</span></div>
        {sample}
        <div className="sig-type-controls">
          {weightSelect}
          <Toggle label="Italic" on={italic} onChange={setItalic} />
        </div>
      </div>
    );
  }

  return (
    <div className="sig-type" ref={specimen} data-family={family}>
      <div className="sig-type-controls">
        <Segments
          label="Typeface"
          value={family}
          options={["Ternive", "Ternive Mono"].map(value => ({ value, label: value }))}
          onChange={setFamily}
        />
        {weightSelect}
        <Toggle label="Italic" on={italic} onChange={setItalic} />
        <label className="sig-range">
          <span>Size</span>
          <input type="range" min={32} max={maxSize} value={size} aria-label="Size" aria-valuetext={`${size} pixels`} onChange={(e) => setPreferredSize(+e.target.value)} />
          <span className="tabular-nums">{size}px</span>
        </label>
      </div>
      {sample}
      <div className="type-row" style={{ fontWeight: +weight, fontStyle: italic ? "italic" : "normal" }}>
        <span>Interface text</span><span>Invoice 0018</span><span>$1,284.50</span>
      </div>
      <ol className="sig-type-weights" aria-label={`${family} weights`}>
        {weights.map((w) => (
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
    </div>
  );
}
