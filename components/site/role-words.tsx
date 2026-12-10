"use client";

import * as React from "react";
import "./role-art.css";

// "designer" and "developer" answer a hover with a small handmade object:
// a gouache brushstroke caught by vector anchors (the drawing becoming a
// design), and an embroidered patch with </> sewn in satin stitch. Both are
// decorative; the sentence reads the same without them.

type Role = "design" | "dev" | "osu";

function css(v: Record<string, string>) {
  return v as React.CSSProperties;
}

/** Paper grain and rough edges, shared by both pieces. */
function Grain({ id, rough = 2.4, seed = 4 }: { id: string; rough?: number; seed?: number }) {
  return (
    <filter id={id} x="-8%" y="-8%" width="116%" height="116%">
      <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="3" seed={seed} result="warp" />
      <feDisplacementMap in="SourceGraphic" in2="warp" scale={rough} result="edge" />
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed + 3} result="n" />
      <feColorMatrix
        in="n"
        type="matrix"
        values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.15"
        result="speck"
      />
      <feComposite in="speck" in2="edge" operator="in" result="specks" />
      <feBlend in="specks" in2="edge" mode="multiply" />
    </filter>
  );
}

export function DesignArt() {
  const u = React.useId().replace(/:/g, "");
  const paint = `rw-paint-${u}`;
  const brush = `rw-brush-${u}`;
  const stroke = "M8 10 C 40 20, 54 74, 98 76 S 156 22, 136 60 S 96 124, 156 126 S 210 100, 214 76";
  return (
    <svg className="role-art role-art-design" viewBox="0 0 240 160" aria-hidden="true">
      <defs>
        <Grain id={paint} rough={3} seed={7} />
        {/* Bristle streaks along the stroke, so it reads as a brush. */}
        <pattern id={brush} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
          <rect width="6" height="6" fill="var(--rw-coral)" />
          <rect width="6" height="1.4" y="1" fill="var(--rw-coral-deep)" opacity="0.55" />
          <rect width="6" height="0.8" y="4" fill="#fff" opacity="0.16" />
        </pattern>
      </defs>
      {/* Paint dabs, as if mixed before the stroke. */}
      <g className="pc-dabs" filter={`url(#${paint})`}>
        <path style={css({ "--d": "380ms", "--c": "var(--rw-coral)" })} d="M26 116c5-9 20-9 24 0s-2 19-13 18-16-9-11-18z" />
        <path style={css({ "--d": "460ms", "--c": "var(--rw-sun)" })} d="M52 136c3-8 17-9 20-1s-3 15-11 14-12-6-9-13z" />
        <path style={css({ "--d": "540ms", "--c": "var(--rw-sky)" })} d="M70 112c2-6 13-7 15 0s-2 11-8 11-9-5-7-11z" />
        <path style={css({ "--d": "620ms", "--c": "var(--rw-leaf)" })} d="M44 98c2-5 10-5 11 0s-1 8-6 8-6-4-5-8z" />
      </g>
      {/* The gouache stroke: textured, slightly rough, drawn out of the word. */}
      <g filter={`url(#${paint})`}>
        <path className="pc-stroke" pathLength={1} d={stroke} stroke={`url(#${brush})`} />
        <path className="pc-stroke pc-stroke-dry" pathLength={1} d={stroke} />
      </g>
      {/* Vector anchors snap onto the painted line. */}
      <g className="pc-handle">
        <line x1="108" y1="42" x2="166" y2="76" />
        <circle cx="108" cy="42" r="3.4" />
        <circle cx="166" cy="76" r="3.4" />
      </g>
      <g className="pc-nodes">
        <rect x="94" y="72" width="8" height="8" style={css({ "--d": "260ms" })} />
        <rect x="133" y="55" width="8" height="8" style={css({ "--d": "380ms" })} />
        <rect x="152" y="122" width="8" height="8" style={css({ "--d": "520ms" })} />
      </g>
      {/* A painted fountain-pen nib at the end of the line. */}
      <g transform="translate(214 76) rotate(-38)">
        <g className="pc-nib" filter={`url(#${paint})`}>
          <path className="nib-body" d="M0 0 L -9 -16 C -9 -26, 9 -26, 9 -16 Z" />
          <path className="nib-cap" d="M-10 -22 h20 v-14 a4 4 0 0 0 -4 -4 h-12 a4 4 0 0 0 -4 4z" />
          <path className="nib-slit" d="M0 -1 V -13" />
          <circle className="nib-hole" cx="0" cy="-14" r="2" />
        </g>
      </g>
    </svg>
  );
}

export function DevArt() {
  const u = React.useId().replace(/:/g, "");
  const cloth = `rw-cloth-${u}`;
  const satin = `rw-satin-${u}`;
  const satinX = `rw-satinx-${u}`;
  const code = `rw-code-${u}`;
  const rim = `rw-rim-${u}`;
  const lift = `rw-lift-${u}`;
  const weave = `rw-weave-${u}`;
  const edge =
    "M16 10 C 54 6, 100 7, 138 11 C 146 12, 150 18, 150 26 C 151 56, 151 86, 148 104 C 147 111, 141 114, 134 114 C 96 116, 56 116, 20 113 C 12 112, 8 107, 8 100 C 7 72, 7 44, 9 22 C 10 14, 12 11, 16 10 Z";
  return (
    <svg className="role-art role-art-dev" viewBox="0 0 158 124" aria-hidden="true">
      <defs>
        <Grain id={cloth} rough={1.6} seed={3} />
        {/* Twill weave of the base cloth. */}
        <pattern id={weave} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="4" height="4" fill="var(--rw-cloth)" />
          <rect width="4" height="1.2" fill="var(--rw-cloth-deep)" opacity="0.5" />
        </pattern>
        {/* Satin stitch: tight parallel threads with a sheen on each. */}
        <pattern id={satin} width="2.4" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(62)">
          <rect width="2.4" height="40" fill="var(--rw-thread)" />
          <rect width="0.5" height="40" fill="var(--rw-thread-shade)" />
          <rect x="1" width="0.5" height="40" fill="#fff" opacity="0.7" />
        </pattern>
        <pattern id={satinX} width="2.4" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)">
          <rect width="2.4" height="40" fill="var(--rw-rim)" />
          <rect width="0.6" height="40" fill="var(--rw-rim-shade)" />
          <rect x="1.1" width="0.5" height="40" fill="#fff" opacity="0.35" />
        </pattern>
        <mask id={code} maskUnits="userSpaceOnUse">
          <g className="cp-code" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
            <path pathLength={1} d="M58 48 L 40 64 L 58 80" style={css({ "--d": "200ms" })} />
            <path pathLength={1} d="M88 42 L 72 86" style={css({ "--d": "330ms" })} />
            <path pathLength={1} d="M102 48 L 120 64 L 102 80" style={css({ "--d": "460ms" })} />
          </g>
        </mask>
        <mask id={rim} maskUnits="userSpaceOnUse">
          <path d={edge} fill="none" stroke="#fff" strokeWidth="7" />
        </mask>
        <filter id={lift} x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="1.2" stdDeviation="0.6" floodColor="#0b1640" floodOpacity="0.55" />
        </filter>
      </defs>
      <g filter={`url(#${cloth})`}>
        <path d={edge} fill={`url(#${weave})`} />
      </g>
      {/* Merrowed rim, the rolled edge every patch has. */}
      <g filter={`url(#${lift})`}>
        <rect width="158" height="124" fill={`url(#${satinX})`} mask={`url(#${rim})`} />
      </g>
      {/* Running stitch just inside the rim. */}
      <path className="cp-run" d="M20 20 H 138 V 104 H 20 Z" />
      {/* A tiny window bar in French knots. */}
      <g className="cp-knots">
        <circle cx="26" cy="27" r="2.6" />
        <circle cx="35" cy="27" r="2.6" />
        <circle cx="44" cy="27" r="2.6" />
      </g>
      {/* </> in satin stitch, sewn in as you watch. */}
      <g filter={`url(#${lift})`}>
        <rect width="158" height="124" fill={`url(#${satin})`} mask={`url(#${code})`} />
      </g>
      <g filter={`url(#${lift})`}>
        <rect className="cp-caret" x="124" y="74" width="5" height="13" rx="1.4" />
      </g>
    </svg>
  );
}

/** Ohio State: a buckeye on its five-fingered leaf, painted. */
export function OsuArt() {
  const u = React.useId().replace(/:/g, "");
  const paint = `rw-osu-${u}`;
  const shell = `rw-shell-${u}`;
  // Buckeye leaflets are broad and rounded, widest near the tip.
  const leaves: [number, number, string][] = [
    [-80, 0.64, "40ms"],
    [-40, 0.84, "90ms"],
    [0, 0.98, "140ms"],
    [40, 0.84, "190ms"],
    [80, 0.64, "240ms"],
  ];
  return (
    <svg className="role-art role-art-osu" viewBox="0 0 220 170" aria-hidden="true">
      <defs>
        <Grain id={paint} rough={2.6} seed={9} />
        <radialGradient id={shell} cx="38%" cy="34%" r="70%">
          <stop offset="0" stopColor="var(--rw-nut-hi)" />
          <stop offset="0.55" stopColor="var(--rw-nut)" />
          <stop offset="1" stopColor="var(--rw-nut-deep)" />
        </radialGradient>
      </defs>
      {/* The leaf: five leaflets that unfurl from the stem. */}
      <g filter={`url(#${paint})`}>
        <path className="osu-stem" pathLength={1} d="M92 150 C 88 160, 80 166, 70 168" />
        {leaves.map(([a, k, d]) => (
          <g key={a} transform={`translate(92 148) rotate(${a}) scale(${k})`}>
            <g className="osu-leaf" style={css({ "--d": d })}>
              <path
                className="osu-blade"
                d="M0 0 C 5 -18, 24 -52, 21 -78 C 18 -100, -18 -100, -21 -78 C -24 -52, -5 -18, 0 0 Z"
              />
              <path className="osu-vein" d="M0 -6 V -88" />
              <path className="osu-vein osu-vein-side" d="M0 -40 L 14 -54 M0 -56 L -15 -70 M0 -66 L 15 -80 M0 -30 L -12 -44" />
            </g>
          </g>
        ))}
      </g>
      {/* The split husk the nuts fell from. */}
      <g className="osu-nut" style={css({ "--d": "260ms" })} filter={`url(#${paint})`}>
        <path
          className="osu-husk"
          d="M150 96 C 170 92, 192 104, 196 124 C 198 140, 188 152, 174 154 C 182 140, 180 118, 160 108 Z"
        />
        <path
          className="osu-spikes"
          d="M168 98 l 3 -6 M182 104 l 6 -4 M192 116 l 7 -1 M196 132 l 6 3 M190 146 l 5 5"
        />
      </g>
      {/* Two buckeyes: glossy shell, pale eye. */}
      <g className="osu-nut" style={css({ "--d": "340ms" })} filter={`url(#${paint})`}>
        <ellipse cx="150" cy="128" rx="25" ry="23" fill={`url(#${shell})`} />
        <path className="osu-eye" d="M134 116 C 140 104, 160 103, 166 112 C 158 118, 142 121, 134 116 Z" />
        <ellipse className="osu-shine" cx="160" cy="132" rx="5" ry="3" />
      </g>
      <g className="osu-nut" style={css({ "--d": "430ms" })} filter={`url(#${paint})`}>
        <ellipse cx="118" cy="142" rx="30" ry="27" fill={`url(#${shell})`} />
        <path className="osu-eye" d="M98 128 C 104 112, 130 110, 138 122 C 128 130, 108 133, 98 128 Z" />
        <ellipse className="osu-shine" cx="130" cy="148" rx="6" ry="3.4" />
      </g>
    </svg>
  );
}

/** A role word that carries its art. */
export function RoleWord({
  role,
  children,
  className,
  only,
}: {
  role: Role;
  children: React.ReactNode;
  className?: string;
  /** Show the art only while the word reads this (Brutus swaps it). */
  only?: string;
}) {
  const [on, setOn] = React.useState(false);
  const enter = (e: React.PointerEvent<HTMLSpanElement>) => {
    if (e.pointerType === "touch") return;
    if (only && e.currentTarget.querySelector(".role-word")?.textContent !== only) return;
    setOn(true);
  };
  return (
    <span
      className={["role", className].filter(Boolean).join(" ")}
      data-role={role}
      data-on={on || undefined}
      onPointerEnter={enter}
      onPointerLeave={() => setOn(false)}
    >
      <span className={role === "dev" && only ? "what-word role-word" : "role-word"}>{children}</span>
      {role === "design" ? <DesignArt /> : role === "dev" ? <DevArt /> : <OsuArt />}
    </span>
  );
}

/** reader: an open book, painted, with a ribbon bookmark. */
export function ReaderArt() {
  const u = React.useId().replace(/:/g, "");
  const paint = `rw-read-${u}`;
  const lines = [44, 54, 64, 74, 84, 94];
  return (
    <svg className="role-art role-art-reader" viewBox="0 0 200 140" aria-hidden="true">
      <defs>
        <Grain id={paint} rough={2.2} seed={5} />
      </defs>
      <g filter={`url(#${paint})`}>
        {/* The cover, just showing behind the pages. */}
        <path className="rd-cover" d="M100 128 C 76 118, 36 116, 10 124 L 10 38 C 36 30, 76 32, 100 42 C 124 32, 164 30, 190 38 L 190 124 C 164 116, 124 118, 100 128 Z" />
        <g className="rd-page rd-left">
          <path className="rd-paper" d="M100 120 C 78 110, 42 108, 18 114 L 18 32 C 42 24, 78 26, 100 36 Z" />
        </g>
        <g className="rd-page rd-right">
          <path className="rd-paper" d="M100 120 C 122 110, 158 108, 182 114 L 182 32 C 158 24, 122 26, 100 36 Z" />
        </g>
      </g>
      {/* Lines of text, set as you watch. */}
      <g className="rd-lines">
        {lines.map((y, i) => (
          <React.Fragment key={y}>
            <path pathLength={1} d={`M30 ${y - 4} C 50 ${y - 9}, 74 ${y - 8}, ${i === 5 ? 70 : 90} ${y - 2}`} style={css({ "--d": `${260 + i * 50}ms` })} />
            <path pathLength={1} d={`M110 ${y - 2} C 128 ${y - 8}, 150 ${y - 9}, ${i === 5 ? 150 : 170} ${y - 4}`} style={css({ "--d": `${300 + i * 50}ms` })} />
          </React.Fragment>
        ))}
      </g>
      {/* The bookmark ribbon, dropping out of the spine. */}
      <g filter={`url(#${paint})`}>
        <path className="rd-ribbon" d="M120 30 L 132 30 L 132 136 L 126 128 L 120 136 Z" />
      </g>
    </svg>
  );
}

/** A detail that pops in (scale and fade) after a delay. */
function d(ms: number) {
  return css({ "--d": `${ms}ms` });
}

/** listener: painted headphones, with a few notes drifting out. */
export function ListenerArt() {
  const u = React.useId().replace(/:/g, "");
  const paint = `rw-listen-${u}`;
  return (
    <svg className="role-art role-art-listener" viewBox="0 0 170 130" aria-hidden="true">
      <defs>
        <Grain id={paint} rough={2.4} seed={12} />
      </defs>
      <g filter={`url(#${paint})`}>
        {/* The band, drawn over the top. */}
        <path className="rw-draw ls-band" pathLength={1} d="M30 86 C 26 30, 114 30, 110 86" style={d(60)} />
        {/* Ear cups: a pad and a shell each. */}
        <g className="rw-pop" style={d(240)}>
          <rect className="ls-shell" x="16" y="72" width="26" height="42" rx="11" />
          <rect className="ls-pad" x="34" y="78" width="10" height="30" rx="5" />
        </g>
        <g className="rw-pop" style={d(320)}>
          <rect className="ls-shell" x="98" y="72" width="26" height="42" rx="11" />
          <rect className="ls-pad" x="96" y="78" width="10" height="30" rx="5" />
        </g>
        {/* Notes, floating up and away. */}
        <g className="rw-pop ls-note" style={d(460)}>
          <path d="M136 52 V 26 L 156 20 V 46" />
          <ellipse cx="131" cy="53" rx="6" ry="4.6" transform="rotate(-18 131 53)" />
          <ellipse cx="151" cy="47" rx="6" ry="4.6" transform="rotate(-18 151 47)" />
        </g>
        <g className="rw-pop ls-note" style={d(580)}>
          <path d="M128 92 V 74" />
          <ellipse cx="123" cy="93" rx="5" ry="3.8" transform="rotate(-18 123 93)" />
          <path d="M128 74 C 134 76, 138 80, 136 86" />
        </g>
      </g>
    </svg>
  );
}

/** napper: a gouache crescent moon on a small cloud, and two stars. */
export function NapperArt() {
  const u = React.useId().replace(/:/g, "");
  const paint = `rw-nap-${u}`;
  return (
    <svg className="role-art role-art-napper" viewBox="0 0 150 130" aria-hidden="true">
      <defs>
        <Grain id={paint} rough={2.6} seed={14} />
      </defs>
      <g filter={`url(#${paint})`}>
        <g className="rw-pop" style={d(40)}>
          <path className="np-moon-fill" d="M76 10 C 42 16, 22 48, 30 80 C 38 110, 72 124, 102 112 C 72 110, 52 86, 54 58 C 56 36, 64 22, 76 10 Z" />
          <circle className="np-crater" cx="44" cy="70" r="5" />
          <circle className="np-crater" cx="58" cy="96" r="3.5" />
        </g>
        <g className="rw-pop" style={d(220)}>
          <path className="np-cloud" d="M62 120 C 50 120, 46 106, 58 103 C 58 92, 74 88, 80 97 C 86 88, 102 90, 102 101 C 114 100, 118 120, 104 120 Z" />
        </g>
        <path className="rw-pop np-star" style={d(380)} d="M118 40 l 3.5 -9 l 3.5 9 l 9 3.5 l -9 3.5 l -3.5 9 l -3.5 -9 l -9 -3.5 z" />
        <path className="rw-pop np-star" style={d(480)} d="M104 14 l 2 -5 l 2 5 l 5 2 l -5 2 l -2 5 l -2 -5 l -5 -2 z" />
      </g>
    </svg>
  );
}

/** copy editor: a proof slip with red marks, and the red pencil. */
export function CopyEditorArt() {
  const u = React.useId().replace(/:/g, "");
  const paint = `rw-copy-${u}`;
  return (
    <svg className="role-art role-art-copy" viewBox="0 0 170 130" aria-hidden="true">
      <defs>
        <Grain id={paint} rough={2} seed={21} />
      </defs>
      <g filter={`url(#${paint})`}>
        <rect className="ce-paper" x="14" y="16" width="118" height="96" rx="4" />
        <g className="ce-lines">
          <path d="M28 38 H 118" />
          <path d="M28 54 H 70 M 88 54 H 116" />
          <path d="M28 70 H 112" />
          <path d="M28 86 H 92" />
        </g>
        {/* Strike, caret, and a loop: the marks of a careful read. */}
        <path className="rw-draw ce-mark" pathLength={1} d="M24 54 C 40 51, 58 57, 74 53" style={d(240)} />
        <path className="rw-draw ce-mark" pathLength={1} d="M76 64 L 80 56 L 84 64" style={d(400)} />
        <path className="rw-draw ce-mark" pathLength={1} d="M94 86 C 104 76, 120 80, 116 90 C 112 98, 96 96, 98 88" style={d(520)} />
      </g>
      <g filter={`url(#${paint})`}>
        <g transform="rotate(-34 128 96)">
          <g className="rw-pop" style={d(640)}>
            <rect className="ce-pencil" x="96" y="90" width="58" height="11" rx="2" />
            <rect className="ce-band" x="148" y="90" width="7" height="11" />
            <path className="ce-wood" d="M96 90 L 84 95.5 L 96 101 Z" />
            <path className="ce-lead" d="M88 93.6 L 84 95.5 L 88 97.4 Z" />
          </g>
        </g>
      </g>
    </svg>
  );
}

/** night owl: a painted owl on a branch, wide awake. */
export function NightOwlArt() {
  const u = React.useId().replace(/:/g, "");
  const paint = `rw-owl-${u}`;
  return (
    <svg className="role-art role-art-owl" viewBox="0 0 130 130" aria-hidden="true">
      <defs>
        <Grain id={paint} rough={2.4} seed={25} />
      </defs>
      <g filter={`url(#${paint})`}>
        <path className="rw-draw ow-branch" pathLength={1} d="M8 116 C 40 110, 90 112, 124 104" style={d(40)} />
        <g className="rw-pop" style={d(160)}>
          {/* Body with ear tufts. */}
          <path className="ow-body" d="M36 112 C 26 90, 26 56, 34 38 L 30 18 L 48 32 C 58 28, 72 28, 82 32 L 100 18 L 96 38 C 104 56, 104 90, 94 112 Z" />
          <path className="ow-belly" d="M48 110 C 42 92, 44 74, 65 70 C 86 74, 88 92, 82 110 Z" />
          <path className="ow-marks" d="M56 86 l 4 4 l 4 -4 M66 96 l 4 4 l 4 -4 M58 100 l 3 3 l 3 -3" />
        </g>
        <g className="rw-pop" style={d(320)}>
          <circle className="ow-ring" cx="50" cy="54" r="15" />
          <circle className="ow-ring" cx="80" cy="54" r="15" />
          <g className="ow-eyes">
            <circle className="ow-eye" cx="50" cy="54" r="10" />
            <circle className="ow-eye" cx="80" cy="54" r="10" />
            <circle className="ow-pupil" cx="51" cy="55" r="5" />
            <circle className="ow-pupil" cx="81" cy="55" r="5" />
            <circle className="ow-glint" cx="53" cy="52" r="1.6" />
            <circle className="ow-glint" cx="83" cy="52" r="1.6" />
          </g>
          <path className="ow-beak" d="M61 62 L 69 62 L 65 72 Z" />
        </g>
        <path className="rw-pop ow-feet" style={d(420)} d="M54 112 v 6 M58 112 v 6 M72 112 v 6 M76 112 v 6" />
      </g>
    </svg>
  );
}

/** early bird: a round little robin, and the sun coming up behind. */
export function EarlyBirdArt() {
  const u = React.useId().replace(/:/g, "");
  const paint = `rw-bird-${u}`;
  return (
    <svg className="role-art role-art-bird" viewBox="0 0 150 130" aria-hidden="true">
      <defs>
        <Grain id={paint} rough={2.4} seed={31} />
      </defs>
      <g filter={`url(#${paint})`}>
        <g className="eb-sun" style={d(20)}>
          <path className="eb-sun-disc" d="M92 97 A 26 26 0 0 1 144 97 Z" />
          <path className="eb-rays" d="M118 60 V 50 M98 68 L 91 61 M138 68 L 145 61 M88 86 L 79 83 M148 86 L 157 83" />
        </g>
        <path className="rw-draw eb-ground" pathLength={1} d="M10 100 C 50 94, 110 94, 146 98" style={d(120)} />
        <g className="rw-pop" style={d(260)}>
          <path className="eb-tail" d="M26 64 L 4 50 L 10 72 Z" />
          <ellipse className="eb-body" cx="46" cy="68" rx="26" ry="23" />
          <path className="eb-breast" d="M48 56 C 66 56, 74 72, 65 86 C 58 93, 46 88, 48 76 Z" />
          <path className="eb-wing" d="M26 66 C 30 54, 46 56, 48 70 C 42 80, 30 78, 26 66 Z" />
          <circle className="eb-eye" cx="59" cy="56" r="3" />
          <circle className="eb-glint" cx="60" cy="55" r="1" />
          <path className="eb-beak" d="M70 58 L 81 62 L 70 65 Z" />
          <path className="eb-legs" d="M42 89 v 9 M52 89 v 9" />
        </g>
      </g>
    </svg>
  );
}

/** pixel pusher: a heart, set square by square on a grid. */
export function PixelPusherArt() {
  const rows = [
    ".##...##.",
    "#oo#.####",
    "#o#######",
    "#########",
    ".#######.",
    "..#####..",
    "...###...",
    "....#....",
  ];
  const cells: { x: number; y: number; hi: boolean }[] = [];
  rows.forEach((r, y) => [...r].forEach((c, x) => c !== "." && cells.push({ x, y, hi: c === "o" })));
  const S = 12;
  return (
    <svg className="role-art role-art-pixel" viewBox="0 0 130 120" aria-hidden="true">
      <g className="px-grid">
        {Array.from({ length: 10 }, (_, i) => (
          <path key={`v${i}`} d={`M${11 + i * S} 6 V ${6 + 9 * S}`} />
        ))}
        {Array.from({ length: 10 }, (_, i) => (
          <path key={`h${i}`} d={`M11 ${6 + i * S} H ${11 + 9 * S}`} />
        ))}
      </g>
      {cells.map((c, i) => (
        <rect
          key={i}
          className={c.hi ? "rw-pop px px-hi" : "rw-pop px"}
          x={12 + c.x * S}
          y={7 + c.y * S}
          width={S - 2}
          height={S - 2}
          style={d(60 + (c.y * 9 + c.x) * 9)}
        />
      ))}
    </svg>
  );
}

const SWAP_ART: Partial<Record<string, () => React.ReactElement>> = {
  developer: DevArt,
  reader: ReaderArt,
  listener: ListenerArt,
  napper: NapperArt,
  "copy editor": CopyEditorArt,
  "night owl": NightOwlArt,
  "early bird": EarlyBirdArt,
  "pixel pusher": PixelPusherArt,
};

/** How long a swapped word shows its piece on its own (napper: while asleep). */
const SHOW_FOR: Record<string, number> = { napper: Infinity };

/**
 * The header's second word. Brutus swaps it (reader, listener, napper, night
 * owl…). Each swap brings its own piece in beside the word for a moment, on
 * its own, since the moments happen away from the pointer; hovering shows it
 * again. "developer", the resting word, shows its piece on hover only.
 */
function SwapWord() {
  const ref = React.useRef<HTMLSpanElement>(null);
  const [hover, setHover] = React.useState(false);
  const [auto, setAuto] = React.useState(false);
  const [word, setWord] = React.useState("developer");
  React.useEffect(() => {
    const el = ref.current?.querySelector(".what-word");
    if (!el) return;
    let t = 0;
    const mo = new MutationObserver(() => {
      const w = (el.textContent ?? "").trim();
      setWord(w);
      window.clearTimeout(t);
      const show = w !== "developer" && !!SWAP_ART[w] && !matchMedia("(max-width: 640px)").matches;
      setAuto(show);
      const ms = SHOW_FOR[w] ?? 3200;
      if (show && Number.isFinite(ms)) t = window.setTimeout(() => setAuto(false), ms);
    });
    mo.observe(el, { childList: true, characterData: true, subtree: true });
    return () => {
      mo.disconnect();
      window.clearTimeout(t);
    };
  }, []);
  const Art: (() => React.ReactElement) | undefined = SWAP_ART[word];
  const on = (hover || auto) && !!Art;
  return (
    <span
      ref={ref}
      className="role"
      data-role="dev"
      data-word={word}
      data-on={on || undefined}
      onPointerEnter={(e) => {
        if (e.pointerType !== "touch") setHover(true);
      }}
      onPointerLeave={() => setHover(false)}
    >
      <span className="what-word role-word">developer</span>
      {/* Keyed by word: a new word mounts fresh, so its drawing plays in. */}
      {Art && <ArtIn key={word} on={on} Art={Art} />}
    </span>
  );
}

/** Mounts the art hidden, then turns it on a frame later so it animates. */
function ArtIn({ on, Art }: { on: boolean; Art: () => React.ReactElement }) {
  const [ready, setReady] = React.useState(false);
  React.useEffect(() => {
    const r = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(r);
  }, []);
  return (
    <span className="role-art-slot" data-live={(on && ready) || undefined}>
      <Art />
    </span>
  );
}

export function RoleWords() {
  return (
    <>
      <RoleWord role="design">Designer</RoleWord> &amp; <SwapWord />
    </>
  );
}
