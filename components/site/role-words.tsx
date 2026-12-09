"use client";

import * as React from "react";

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

export function RoleWords() {
  return (
    <>
      <RoleWord role="design">Designer</RoleWord> &amp;{" "}
      <RoleWord role="dev" only="developer">
        developer
      </RoleWord>
    </>
  );
}
