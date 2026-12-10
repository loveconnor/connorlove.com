"use client";

import * as React from "react";

/*
  Brutus, the header's resident jokester: a pixel-art fan rendering of the
  Ohio State mascot (buckeye head, scarlet-and-gray striped rugby shirt, gray
  pants). No university logos or wordmarks are drawn.

  He lives beside the name and treats the header as his stage. He walks
  along the role line, feet on the actual tops of its letters, and every
  so often, when nobody is busy, he runs a gag:

    stroll       wanders out into the empty header and back
    steal        pinches the last letter of the name, shows it off, throws it back
    tug          grabs "developer" and pulls it like taffy until it snaps
    hang         drops upside down from the top of the page on a thread: boo
    peek         ducks into the floor and peeks out
    chant        spells O-H-I-O with his arms

  And he reacts to the visitor:

    arriving           waves hello
    pointer            his eyes follow it; reach for him and he may duck
    clicking him       backflip
    the name           hover: he cheers "O-H!" and the letters ripple
    typing             he types along; the role line says "listener"
    scrolling          he walks in place; keep reading and it says "reader"
    copying text       a cheer; "copy editor"
    theme cord         "whoa!"; night owl / early bird / pixel pusher
    the guide          types alongside while it builds a view
    nothing at all     sits down and naps; any input wakes him

  One actor on the page by the name, plus a small copy in the floating nav
  that mirrors his pose once the name has scrolled away.
*/

/* ── Art ───────────────────────────────────────────────────────── */

const W = 22;
const H = 30;
const N = W * H;
const CELL = 1.5; // CSS px per art pixel (3 device px on retina): small enough
// that his head clears the top of the page when he stands on the role line
const AW = W * CELL;
const AH = H * CELL;
const CX = 10.5 * CELL; // his visual centre line
const FEET = 29 * CELL; // from the top of the sprite to the soles

const SHELL = 1,
  CAP = 2,
  SHINE = 3,
  WHITE = 4,
  DARK = 5,
  SCARLET = 6,
  GRAY = 7,
  SKIN = 8,
  PANTS = 9,
  SHOES = 10,
  LINE = 11;

type Arm = "down" | "swing" | "up" | "wave" | "out" | "low" | "type1" | "type2" | "hang" | "reach";
type Legs = "stand" | "stepA" | "stepB" | "tuck" | "sit";
type Face = "grin" | "blink" | "happy" | "sleep" | "surprise" | "curious" | "talk" | "wink" | "oof";
type Look = { x: number; y: number };
type Pose = { l: Arm; r: Arm; legs: Legs; face: Face; look: Look };

const IDLE: Pose = { l: "down", r: "down", legs: "stand", face: "grin", look: { x: 0, y: 0 } };

// Where a hand is, for the gags that hold things (viewer's-left arm).
// The right arm raised ("up", mirrored): where its hand is.
const HAND_UP_R = { x: 17.5 * CELL, y: 11.5 * CELL };

type Cells = [number, number][];
const span = (x0: number, x1: number, y: number): Cells => {
  const c: Cells = [];
  for (let x = x0; x <= x1; x++) c.push([x, y]);
  return c;
};

// The viewer's-left arm in each pose; the other arm mirrors it about col 10.
const ARMS: Record<Arm, { sleeve: Cells; hand: Cells }> = {
  // Straight up beside the head, hands gripping overhead.
  hang: {
    sleeve: [...span(5, 6, 16), ...span(4, 5, 15), [3, 14], ...[4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((y) => [3, y] as [number, number])],
    hand: [...span(3, 4, 2), ...span(3, 4, 3)],
  },
  // Mid-climb: this hand lower, the other one reaching.
  reach: {
    sleeve: [...span(5, 6, 16), ...span(4, 5, 15), [3, 14], ...[8, 9, 10, 11, 12, 13].map((y) => [3, y] as [number, number])],
    hand: [...span(3, 4, 6), ...span(3, 4, 7)],
  },
  down: { sleeve: [16, 17, 18, 19, 20, 21].flatMap((y) => span(5, 6, y)), hand: span(5, 6, 22) },
  swing: { sleeve: [16, 17, 18, 19, 20].flatMap((y) => span(5, 6, y)), hand: span(5, 6, 21) },
  up: {
    sleeve: [...span(5, 6, 16), ...span(4, 5, 15), ...span(3, 4, 14), [3, 13]],
    hand: [...span(2, 3, 11), ...span(2, 3, 12)],
  },
  wave: {
    sleeve: [...span(5, 6, 16), ...span(4, 5, 15), ...span(3, 4, 14), [2, 13]],
    hand: [...span(1, 2, 11), ...span(1, 2, 12)],
  },
  out: { sleeve: [...span(3, 6, 16), ...span(3, 6, 17)], hand: [...span(1, 2, 16), ...span(1, 2, 17)] },
  low: {
    sleeve: [...span(5, 6, 16), ...span(4, 5, 17), ...span(4, 5, 18), ...span(3, 4, 19), ...span(3, 4, 20), [2, 21], [3, 21], [2, 22]],
    hand: [...span(1, 2, 23), ...span(1, 2, 24)],
  },
  type1: { sleeve: [...span(5, 6, 16), ...span(5, 6, 17), ...span(5, 6, 18), [6, 19]], hand: span(7, 8, 20) },
  type2: { sleeve: [...span(5, 6, 16), ...span(5, 6, 17), ...span(5, 6, 18), [6, 19]], hand: span(7, 8, 19) },
};

const HEAD = (() => {
  const b = new Uint8Array(N);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const nx = (x - 10) / 6.6;
      const ny = (y - 9) / 6.4;
      if (nx * nx + ny * ny > 1) continue;
      const px = (x - 10) / 4.8;
      const py = (y - 5.2) / 2.2;
      b[y * W + x] = px * px + py * py <= 1 ? CAP : SHELL;
    }
  for (const [x, y] of [
    [15, 12],
    [15, 13],
    [14, 14],
  ])
    b[y * W + x] = SHINE;
  return b;
})();

const STRIPE = (y: number) => ((y - 16) % 3 === 2 ? GRAY : SCARLET);

function draw(p: Pose): Uint8Array {
  const k = new Uint8Array(N);
  const set = (x: number, y: number, v: number) => {
    if (x >= 0 && x < W && y >= 0 && y < H) k[y * W + x] = v;
  };

  // Legs.
  if (p.legs === "sit") {
    for (const [x, y] of [...span(6, 14, 24), ...span(4, 16, 25)]) set(x, y, PANTS);
    for (const [x, y] of [...span(2, 3, 25), ...span(17, 18, 25), [3, 24], [17, 24]] as Cells) set(x, y, SHOES);
  } else {
    for (const [x, y] of span(7, 13, 24)) set(x, y, PANTS);
    const leg = (x0: number, up: boolean) => {
      const bottom = up ? 26 : 27;
      for (let y = 25; y <= bottom; y++) for (let x = x0; x < x0 + 3; x++) set(x, y, PANTS);
      const s0 = x0 < 10 ? x0 - 1 : x0;
      for (let x = s0; x < s0 + 4; x++) set(x, bottom + 1, SHOES);
    };
    leg(7, p.legs === "stepA" || p.legs === "tuck");
    leg(11, p.legs === "stepB" || p.legs === "tuck");
  }

  // Shirt and sleeves.
  for (let y = 16; y <= 23; y++) for (let x = 7; x <= 13; x++) set(x, y, STRIPE(y));
  const arm = (a: Arm, side: 1 | -1) => {
    const m = (x: number) => (side === 1 ? x : 20 - x);
    ARMS[a].sleeve.forEach(([x, y]) => set(m(x), y, y >= 16 ? STRIPE(y) : SCARLET));
    ARMS[a].hand.forEach(([x, y]) => set(m(x), y, SKIN));
  };
  arm(p.l, 1);
  arm(p.r, -1);

  // Head over the collar.
  for (let i = 0; i < N; i++) if (HEAD[i]) k[i] = HEAD[i];

  // Eyes.
  const { x: ox, y: oy } = p.look;
  const eye = (cx: number, shut: boolean) => {
    if (shut) {
      for (let x = cx - 1; x <= cx + 1; x++) set(x, 9, DARK);
      return;
    }
    const top = p.face === "surprise" ? 7 : 8;
    for (let y = top; y <= 9; y++) for (let x = cx - 1; x <= cx + 1; x++) set(x, y, WHITE);
    const px = cx + ox;
    if (oy <= 0) set(px, top === 7 && oy === 0 ? 8 : top, DARK);
    if (oy >= 0) set(px, 9, DARK);
  };
  if (p.face === "happy") {
    for (const cx of [7, 13]) {
      set(cx - 1, 9, DARK);
      set(cx, 8, DARK);
      set(cx + 1, 9, DARK);
    }
  } else if (p.face === "oof") {
    for (const cx of [7, 13]) for (const [x, y] of [[cx - 1, 7], [cx + 1, 7], [cx, 8], [cx - 1, 9], [cx + 1, 9]] as Cells) set(x, y, DARK);
  } else {
    const shut = p.face === "blink" || p.face === "sleep";
    eye(7, shut);
    eye(13, shut || p.face === "wink");
  }

  // Mouth.
  const grin = () => {
    set(6, 11, DARK);
    set(14, 11, DARK);
    for (const [x, y] of span(7, 13, 12)) set(x, y, WHITE);
    for (const [x, y] of span(8, 12, 13)) set(x, y, DARK);
  };
  switch (p.face) {
    case "happy":
      set(5, 11, DARK);
      set(15, 11, DARK);
      for (let x = 6; x <= 14; x++) set(x, 12, x === 6 || x === 14 ? DARK : WHITE);
      for (const [x, y] of span(7, 13, 13)) set(x, y, DARK);
      for (const [x, y] of span(9, 11, 14)) set(x, y, SCARLET);
      break;
    case "sleep":
      set(10, 12, DARK);
      break;
    case "surprise":
      for (const [x, y] of [...span(9, 11, 12), ...span(9, 11, 13)]) set(x, y, DARK);
      break;
    case "curious":
      for (const [x, y] of span(9, 11, 12)) set(x, y, DARK);
      set(12, 11, DARK);
      break;
    case "talk":
      for (const [x, y] of span(7, 13, 12)) set(x, y, WHITE);
      for (const [x, y] of [...span(8, 12, 13), ...span(9, 11, 14)]) set(x, y, DARK);
      break;
    case "oof":
      for (const x of [8, 10, 12]) set(x, 12, DARK);
      for (const x of [9, 11]) set(x, 13, DARK);
      break;
    case "wink":
      grin();
      set(15, 10, DARK);
      break;
    default:
      grin();
  }

  // A one-pixel outline, so he reads as a sprite on any background.
  const out = k.slice();
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (k[y * W + x]) continue;
      const near =
        (x > 0 && k[y * W + x - 1]) ||
        (x < W - 1 && k[y * W + x + 1]) ||
        (y > 0 && k[(y - 1) * W + x]) ||
        (y < H - 1 && k[(y + 1) * W + x]);
      if (near) out[y * W + x] = LINE;
    }
  return out;
}

function palette(dark: boolean): string[] {
  return [
    "",
    dark ? "#804e2c" : "#663a1e", // shell: mahogany
    dark ? "#e0ba86" : "#d6aa72", // cap: the pale "eye" of the nut
    dark ? "#a8704a" : "#8f5c38", // shine
    "#fffdf7", // eye whites, teeth
    "#1a0e08", // pupils, mouth
    dark ? "#ce1818" : "#bb0000", // scarlet
    dark ? "#b4bcc2" : "#a8aeb2", // gray
    "#eebe96", // hands
    dark ? "#88888c" : "#747478", // pants
    dark ? "#463e38" : "#26201c", // shoes
    dark ? "#0a0806" : "#24140c", // outline
  ];
}

function paint(canvas: HTMLCanvasElement, p: Pose, cell: number) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const px = Math.max(1, Math.round(cell * dpr));
  if (canvas.width !== W * px) {
    canvas.width = W * px;
    canvas.height = H * px;
  }
  const colors = palette(document.documentElement.getAttribute("data-theme") === "dark");
  const k = draw(p);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < N; i++) {
    if (!k[i]) continue;
    ctx.fillStyle = colors[k[i]];
    ctx.fillRect((i % W) * px, Math.floor(i / W) * px, px, px);
  }
}

/* The portable hole: a pixel ellipse seen from slightly above. The whole
   hole is drawn behind him; its near rim is drawn again in front, so when
   he drops in, the rim is what hides him. */
const HW = 20;
const HH = 7;
function paintHole(back: HTMLCanvasElement, front: HTMLCanvasElement) {
  const dark = document.documentElement.getAttribute("data-theme") === "dark";
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const px = Math.max(1, Math.round(CELL * dpr));
  const c = {
    deep: "#050302",
    far: dark ? "#2a1b11" : "#3b2616", // the far wall, catching light
    dirt: dark ? "#5a3f29" : "#8a6240",
    lip: dark ? "#6e4e34" : "#a37a54",
    line: dark ? "#0a0806" : "#24140c",
  };
  const g = HW + 2;
  const h = HH + 2;
  for (const cv of [back, front]) {
    cv.width = g * px;
    cv.height = h * px;
  }
  const b = back.getContext("2d")!;
  const f = front.getContext("2d")!;
  const at = (x: number, y: number) => {
    const nx = (x + 0.5 - g / 2) / (HW / 2);
    const ny = (y + 0.5 - h / 2) / (HH / 2);
    return { nx, ny, d: nx * nx + ny * ny };
  };
  const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < g && y < h && at(x, y).d <= 1;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < g; x++) {
      const { nx, ny, d } = at(x, y);
      let color = "";
      let near = false;
      if (d <= 1) {
        const inner = (nx / 0.8) ** 2 + (ny / 0.62) ** 2 <= 1;
        if (inner) color = ny < -0.15 ? c.far : c.deep;
        else {
          color = ny < 0 ? c.dirt : c.lip;
          near = ny > 0;
        }
      } else if (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1)) {
        color = c.line;
        near = ny > 0;
      }
      if (!color) continue;
      b.fillStyle = color;
      b.fillRect(x * px, y * px, px, px);
      if (near) {
        f.fillStyle = color;
        f.fillRect(x * px, y * px, px, px);
      }
    }
}
const HOLE_W = (HW + 2) * CELL;
const HOLE_H = (HH + 2) * CELL;

const poseKey = (p: Pose) => `${p.l}${p.r}${p.legs}${p.face}${p.look.x}${p.look.y}`;


/* ── Small async kit ───────────────────────────────────────────── */

class Abort extends Error {}
const frame = () => new Promise<number>((r) => requestAnimationFrame(r));
const wait = (ms: number, sig: AbortSignal) =>
  new Promise<void>((res, rej) => {
    if (sig.aborted) return rej(new Abort());
    const t = setTimeout(res, ms);
    sig.addEventListener(
      "abort",
      () => {
        clearTimeout(t);
        rej(new Abort());
      },
      { once: true },
    );
  });
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeIn = (t: number) => t * t * t;
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isField = (el: Element | null): el is HTMLElement =>
  !!el && el.matches("textarea, input:not([type=range]):not([type=checkbox]):not([type=radio]), [contenteditable='true']");

const SLEEP_AFTER = 26000;

/* ── The actor ─────────────────────────────────────────────────── */

export function Brutus() {
  const stageRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const stage = stageRef.current;
    const zone = stage?.parentElement;
    if (!stage || !zone) return;
    const actor = stage.querySelector<HTMLDivElement>(".brutus-actor")!;
    const canvas = actor.querySelector("canvas")!;
    // Speech lives outside the stage so it can sit above the text.
    const bubble = zone.querySelector<HTMLDivElement>(".brutus-say")!;
    const thread = stage.querySelector<HTMLDivElement>(".brutus-thread")!;
    const holeBack = stage.querySelector<HTMLCanvasElement>(".brutus-hole")!;
    const holeFront = stage.querySelector<HTMLCanvasElement>(".brutus-rim")!;
    paintHole(holeBack, holeFront);

    // He stands in front of the text (on the role line, the name is the
    // backdrop behind him), so nothing needs masking. Animations on page
    // text go through here.
    zone.querySelectorAll(".identity-halo").forEach((el) => el.remove());
    const animateBoth = (el: HTMLElement, k: Keyframe[], o: KeyframeAnimationOptions) => el.animate(k, o);
    const root = document.documentElement;
    const life = new AbortController();

    // Where everything is, in the zone's coordinates.
    const geo = {
      homeX: 0,
      standY: 0,
      textL: 0,
      textR: 0,
      roamMax: 0,
      canRoam: false,
    };
    // The role line is his floor: the actual tops of its glyphs, char by
    // char, so he steps up onto a "d" or "&" and down again.
    type Seg = { l: number; r: number; top: number };
    const floor = { ok: false, l: 0, r: 0, segs: [] as Seg[], xTop: 0 };
    const metrics = document.createElement("canvas").getContext("2d");
    const rel = (el: Element) => {
      const z = zone.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      return { l: r.left - z.left, r: r.right - z.left, t: r.top - z.top, b: r.bottom - z.top, w: r.width, h: r.height };
    };
    const letters = () => [...zone.querySelectorAll<HTMLElement>(".who .ch")];
    const word = () => zone.querySelector<HTMLElement>(".what-word");
    const measure = () => {
      const spot = zone.querySelector(".brutus-spot");
      const text = zone.querySelector(".identity-text:not(.identity-halo)");
      if (!spot || !text) return;
      const s = rel(spot);
      const t = rel(text);
      geo.homeX = s.l + s.w / 2 - CX;
      // Feet on the role line, but never with his head past the page top
      // (short mobile headers); the sprite's top two rows are empty.
      const pageTop = -(zone.getBoundingClientRect().top + window.scrollY);
      geo.standY = Math.max(t.b + 2 - FEET, pageTop - 2);
      geo.textL = t.l;
      geo.textR = t.r;
      const end = document.querySelector(".header-end");
      const limit = end ? rel(end).l - AW - 12 : t.r + 200;
      geo.roamMax = Math.min(t.r + 190, limit);
      geo.canRoam = geo.roamMax > t.r + 24;
      measureFloor();
    };
    function measureFloor() {
      floor.ok = false;
      floor.segs = [];
      if (!zone) return;
      const line = zone.querySelector<HTMLElement>(".identity-text:not(.identity-halo) .what-rest");
      if (!line || !metrics || line.getBoundingClientRect().width < 40) return;
      const cs = getComputedStyle(line);
      metrics.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const fontAscent = metrics.measureText("Hxg").fontBoundingBoxAscent;
      const xAscent = metrics.measureText("x").actualBoundingBoxAscent;
      const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT, {
        acceptNode: (n) => (n.parentElement?.closest("svg") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
      });
      const range = document.createRange();
      const z = zone.getBoundingClientRect();
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const str = n.textContent ?? "";
        for (let i = 0; i < str.length; i++) {
          range.setStart(n, i);
          range.setEnd(n, i + 1);
          const r = range.getBoundingClientRect();
          if (r.width <= 0) continue;
          const baseline = r.top - z.top + fontAscent;
          const ch = str[i];
          // Spaces are bridged at x-height; glyphs at their real height.
          const up = ch.trim() ? Math.max(metrics.measureText(ch).actualBoundingBoxAscent, 1) : xAscent;
          floor.segs.push({ l: r.left - z.left, r: r.right - z.left, top: baseline - up });
        }
      }
      if (!floor.segs.length) return;
      floor.l = floor.segs[0].l;
      floor.r = floor.segs[floor.segs.length - 1].r;
      floor.xTop = floor.segs[floor.segs.length - 1].top;
      floor.ok = true;
    }
    // His soles span the middle of the sprite.
    const FOOT = 5;
    const surface = (cx: number) => {
      let top = Infinity;
      for (const s of floor.segs) if (s.r > cx - FOOT && s.l < cx + FOOT) top = Math.min(top, s.top);
      return top === Infinity ? floor.xTop : top;
    };
    const onFloorY = (x: number) => surface(x + CX) - FEET;
    measure();

    // Actor state.
    const A = {
      x: geo.homeX,
      y: geo.standY,
      rot: 0,
      sx: 1,
      sy: 1,
      flipY: false,
      sink: 0,
      hole: { x: 0, s: 0 },
      sayLeft: false, // speech on his left, clear of whatever his right hand holds
      pose: { ...IDLE } as Pose,
      autoLook: true,
      say: "",
      busy: false,
    };

    const watch = {
      look: { x: 0, y: 0 } as Look,
      pointer: { x: -1e4, y: -1e4 },
      pointerAt: 0,
      activeAt: performance.now(),
      blinkUntil: 0,
      nextBlink: performance.now() + 3000,
      overName: false,
      focusEl: null as HTMLElement | null,
      talkUntil: 0,
      scrollUntil: 0,
      scrollRun: 0,
      deepest: 0,
      lastY: window.scrollY,
      building: root.hasAttribute("data-build"),
      visible: true,
      word: "developer",
      wordUntil: 0,
      shown: "developer",
      lastShy: 0,
    };
    const sleeping = (now: number) => now - watch.activeAt > SLEEP_AFTER;

    /* Rendering. */
    let lastKey = "";
    let lastSay = "";
    const render = (p: Pose) => {
      const sitDrop = p.legs === "sit" ? 3 * CELL : 0;
      actor.style.transform = `translate(${A.x}px, ${A.y + A.sink + sitDrop}px) rotate(${A.rot}deg) scale(${A.sx}, ${(A.flipY ? -1 : 1) * A.sy})`;
      // In the hole, everything below the near rim is hidden; the rim itself
      // is drawn over him.
      actor.style.clipPath = A.sink > 0 ? `inset(0 0 ${Math.max(0, A.sink - 3)}px 0)` : "";
      if (A.hole.s > 0.01) {
        const gy = geo.standY + FEET;
        const t = `translate(${A.hole.x - HOLE_W / 2}px, ${gy - HOLE_H / 2}px) scale(${A.hole.s}, ${Math.min(1, A.hole.s * 1.4)})`;
        holeBack.style.transform = t;
        holeFront.style.transform = t;
        holeBack.style.display = holeFront.style.display = "block";
      } else holeBack.style.display = holeFront.style.display = "none";
      const key = poseKey(p);
      if (key !== lastKey) {
        lastKey = key;
        paint(canvas, p, CELL);
      }
      if (A.say !== lastSay) {
        lastSay = A.say;
        if (A.say) bubble.textContent = A.say;
        bubble.toggleAttribute("data-show", !!A.say);
      }
      // Speech sits beside his head, never above it (he lives at the top
      // edge of the page). Beside the name it goes on his left, so it never
      // covers the name, unless that would leave the screen.
      if (A.say) {
        const zr = zone.getBoundingClientRect();
        const zl = zr.left;
        // Keep it clear of the top edge of the page.
        const pageTop = -(zr.top + window.scrollY);
        const headY = Math.max(pageTop + 13, A.flipY ? A.y + AH - 20 : A.y + A.sink + sitDrop + 18);
        const fits = zl + A.x + 6 - bubble.offsetWidth > 4;
        const leftward = (A.sayLeft || A.x + CX < geo.textL + 4) && fits;
        bubble.dataset.side = leftward ? "l" : "r";
        // Placed with left/top, so the pop-in scale only scales the bubble.
        bubble.style.left = `${leftward ? A.x + 6 : A.x + AW - 6}px`;
        bubble.style.top = `${headY}px`;
        bubble.style.transform = leftward ? "translate(-100%, -50%)" : "translateY(-50%)";
      }
      if (A.flipY) {
        thread.style.display = "block";
        thread.style.transform = `translate(${A.x + CX - 0.5}px, 0)`;
        thread.style.height = `${Math.max(0, 400 + A.y + 3 * CELL)}px`;
      } else thread.style.display = "none";
    };

    /* What he does when no gag is running. */
    const baseline = (now: number): { pose: Pose; say: string } => {
      const k = Math.floor(now / 130) % 2 === 0;
      if (watch.building)
        return { pose: { l: k ? "type1" : "type2", r: k ? "type2" : "type1", legs: "stand", face: k ? "talk" : "grin", look: { x: 1, y: 0 } }, say: "" };
      if (sleeping(now)) {
        const z = ["z", "z z", "z z z"][Math.floor(now / 600) % 3];
        return { pose: { ...IDLE, legs: "sit", face: "sleep" }, say: z };
      }
      if (watch.overName) {
        const w = Math.floor(now / 220) % 2 === 0;
        return { pose: { l: w ? "up" : "wave", r: w ? "wave" : "up", legs: "stand", face: "happy", look: { x: 0, y: 0 } }, say: "O-H!" };
      }
      if (watch.focusEl) {
        const typing = now < watch.talkUntil;
        return {
          pose: { l: typing && k ? "type1" : "type2", r: typing && !k ? "type1" : "type2", legs: "stand", face: typing ? "talk" : "curious", look: watch.look },
          say: "",
        };
      }
      if (now < watch.scrollUntil && !reduced()) {
        const s = Math.floor(now / 160) % 2 === 0;
        return { pose: { l: s ? "swing" : "down", r: s ? "down" : "swing", legs: s ? "stepA" : "stepB", face: "grin", look: watch.look }, say: "" };
      }
      return { pose: { ...IDLE, look: watch.look }, say: "" };
    };

    /* The role line's last word. */
    const setWord = (w: string, ms: number) => {
      watch.word = w;
      watch.wordUntil = performance.now() + ms;
    };
    const wordNow = (now: number) => {
      if (now < watch.wordUntil) return watch.word;
      if (sleeping(now)) return "napper";
      if (watch.focusEl) return "listener";
      return "developer";
    };
    const swapWord = (next: string) => {
      if (next === watch.shown) return;
      watch.shown = next;
      const el = word();
      if (!el) return;
      if (reduced()) {
        el.textContent = next;
        return;
      }
      const out = animateBoth(el, 
        [
          { transform: "none", opacity: 1 },
          { transform: "translateY(-55%)", opacity: 0 },
        ],
        { duration: 150, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" },
      );
      out.onfinish = () => {
        if (watch.shown !== next) return;
        el.textContent = next;
        out.cancel();
        animateBoth(el, 
          [
            { transform: "translateY(55%)", opacity: 0 },
            { transform: "none", opacity: 1 },
          ],
          { duration: 260, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
        );
      };
    };

    /* The frame loop: blinking, looking, baseline poses, drawing. */
    let raf = 0;
    let frames = 0;
    const loop = (now: number) => {
      // Ask for the next frame before doing anything, so a single bad
      // frame can never stop him for good.
      raf = document.hidden ? 0 : requestAnimationFrame(loop);
      try {
        frameWork(now);
      } catch (e) {
        console.error(e);
        // Whatever went wrong, put him back where he belongs.
        interrupt();
        tidy();
        A.x = geo.homeX;
        A.y = geo.standY;
      }
    };
    let busySince = 0;
    const frameWork = (now: number) => {
      // Watchdog: no gag runs this long; if one does, it is stuck.
      if (A.busy) {
        if (!busySince) busySince = now;
        else if (now - busySince > 20000) {
          busySince = 0;
          interrupt();
          tidy();
          A.busy = false;
          current = null;
        }
      } else busySince = 0;
      if (!A.busy && ++frames % 30 === 0) {
        measure();
        A.x = geo.homeX;
        A.y = geo.standY;
      }
      if (!reduced() && now > watch.nextBlink) {
        watch.blinkUntil = now + 140;
        watch.nextBlink = now + rand(2600, 6000);
      }
      // A still pointer: he glances about.
      if (!reduced() && now - watch.pointerAt > 4000 && Math.random() < 0.006) {
        const r = Math.random();
        watch.look = r < 0.4 ? { x: 0, y: 0 } : { x: r < 0.7 ? -1 : 1, y: Math.random() < 0.25 ? -1 : 0 };
      }
      let pose: Pose;
      if (A.busy) {
        pose = { ...A.pose };
        if (A.autoLook) pose.look = watch.look;
      } else {
        const b = baseline(now);
        pose = b.pose;
        A.say = b.say;
      }
      if (pose.face === "grin" && now < watch.blinkUntil) pose.face = "blink";
      if (reduced()) pose.look = { x: 0, y: 0 };
      render(pose);
      swapWord(wordNow(now));
    };
    const kick = () => {
      if (!raf && !document.hidden) raf = requestAnimationFrame(loop);
    };

    /* Movement primitives for the gags. */
    const tween = async (ms: number, f: (t: number) => void, sig: AbortSignal) => {
      const t0 = performance.now();
      for (;;) {
        if (sig.aborted) throw new Abort();
        const now = await frame();
        const t = Math.min(1, (now - t0) / ms);
        f(t);
        if (t >= 1) return;
      }
    };
    const pose = (p: Partial<Pose>) => {
      A.pose = { ...A.pose, ...p };
    };
    // The word under his feet gives a little under his weight.
    const dip = (cx: number | null) => {
      zone.querySelectorAll<HTMLElement>(".identity-text:not(.identity-halo) .role").forEach((el) => {
        const r = rel(el);
        const under = cx !== null && r.l < cx + FOOT && r.r > cx - FOOT;
        el.style.translate = under ? "0 1px" : "";
      });
    };
    // Walk along the role line, feet on the glyph tops.
    const walkOn = async (toX: number, sig: AbortSignal, opts: { carry?: () => void; keepR?: boolean; speed?: number } = {}) => {
      const from = A.x;
      const d = toX - from;
      if (Math.abs(d) < 1) return;
      const held = A.pose.r;
      await tween(
        (Math.abs(d) / (opts.speed ?? 40)) * 1000,
        (t) => {
          A.x = from + d * t;
          // Step up and down with the letters, a touch springy.
          A.y += (onFloorY(A.x) - A.y) * 0.45;
          const s = Math.floor(performance.now() / 160) % 2 === 0;
          A.rot = Math.sign(d) * 3;
          pose({ legs: s ? "stepA" : "stepB", l: s ? "swing" : "down", r: opts.keepR ? held : s ? "down" : "swing" });
          dip(A.x + CX);
          opts.carry?.();
        },
        sig,
      );
      A.rot = 0;
      A.y = onFloorY(A.x);
      pose({ legs: "stand", l: "down", r: opts.keepR ? held : "down" });
    };
    // Up onto the role line, and back down to his spot.
    const hopOnto = async (x: number, sig: AbortSignal) => {
      A.autoLook = false;
      pose({ look: { x: 1, y: 0 } });
      await wait(150, sig);
      await jump(x, onFloorY(x), 9, 360, sig);
      dip(x + CX);
      await land(sig);
      A.autoLook = true;
    };
    const hopDown = async (sig: AbortSignal) => {
      dip(null);
      pose({ look: { x: -1, y: 1 } });
      await jump(geo.homeX, geo.standY, 7, 340, sig);
      await land(sig);
    };

    const land = async (sig: AbortSignal) => {
      pose({ legs: "stand" });
      await tween(
        200,
        (t) => {
          const s = Math.sin(t * Math.PI);
          A.sx = 1 + 0.14 * s;
          A.sy = 1 - 0.14 * s;
        },
        sig,
      );
      A.sx = A.sy = 1;
    };
    const jump = async (toX: number, toY: number, height: number, ms: number, sig: AbortSignal, carry?: () => void) => {
      const fx = A.x;
      const fy = A.y;
      pose({ legs: "tuck" });
      await tween(
        ms,
        (t) => {
          A.x = fx + (toX - fx) * t;
          A.y = fy + (toY - fy) * t - 4 * height * t * (1 - t);
          carry?.();
        },
        sig,
      );
    };
    const say = async (text: string, ms: number, sig: AbortSignal) => {
      A.say = text;
      await wait(ms, sig);
      A.say = "";
    };

    // Anything a gag moves on the page is put back here, whatever happens.
    const tidy = () => {
      stage.querySelectorAll(".brutus-held").forEach((n) => n.remove());
      letters().forEach((el) => {
        el.style.visibility = "";
        el.style.translate = "";
        el.style.rotate = "";
        el.style.scale = "";
      });
      const w = word();
      if (w) {
        w.style.scale = "";
        w.style.transformOrigin = "";
      }
      zone.querySelectorAll<HTMLElement>(".role").forEach((el) => {
        el.style.translate = "";
        el.style.scale = "";
        el.style.transformOrigin = "";
      });
      A.rot = 0;
      A.sx = A.sy = 1;
      A.flipY = false;
      A.sink = 0;
      A.hole.s = 0;
      A.say = "";
      A.sayLeft = false;
      A.autoLook = true;
      A.pose = { ...IDLE };
    };

    /* The gags. */
    type Gag = (sig: AbortSignal) => Promise<void>;

    const greet: Gag = async (sig) => {
      for (let i = 0; i < 6; i++) {
        pose({ r: i % 2 ? "wave" : "up", face: "grin" });
        if (i === 0) A.say = "hey!";
        await wait(200, sig);
      }
      A.say = "";
      pose({ r: "down" });
    };

    // Up onto the role line, along the letters to the end of "developer",
    // a look over the edge (sometimes a sit), and back.
    const stroll: Gag = async (sig) => {
      if (!floor.ok) return;
      const start = floor.l + 6 - CX;
      const end = floor.r - 7 - CX;
      await hopOnto(start, sig);
      await walkOn(end, sig);
      A.autoLook = false;
      pose({ look: { x: 1, y: 1 } });
      await wait(650, sig);
      if (Math.random() < 0.55) {
        // Sit on the end of the word and take in the view.
        pose({ legs: "sit", look: { x: 0, y: 0 }, face: "grin" });
        await wait(500, sig);
        A.say = "nice view";
        await wait(1500, sig);
        A.say = "";
        pose({ legs: "stand" });
        await wait(200, sig);
      } else {
        pose({ r: "up", look: { x: 0, y: 0 }, face: "wink" });
        await say("sup", 900, sig);
        pose({ r: "down", face: "grin" });
      }
      A.autoLook = true;
      await walkOn(start, sig);
      await hopDown(sig);
    };

    // From the role line he reaches up into the name and plucks the last
    // letter out, shows it off, and throws it back.
    const steal: Gag = async (sig) => {
      if (!floor.ok) return;
      const ls = letters();
      const el = ls[ls.length - 1];
      if (!el) return;
      const r = rel(el);
      const lx = r.l + r.w / 2;
      const ly = r.t + r.h / 2;
      const spot = Math.max(floor.l + 4 - CX, Math.min(floor.r - 8 - CX, lx - HAND_UP_R.x));
      await hopOnto(floor.l + 6 - CX, sig);
      await walkOn(spot, sig);
      A.autoLook = false;
      pose({ look: { x: 1, y: -1 }, face: "wink" });
      await wait(450, sig);
      pose({ r: "up" });
      // He holds the letter in front of him, so what he carries is a copy
      // drawn on his layer; the real one waits, hidden, in the name.
      const held = document.createElement("span");
      held.className = "brutus-held";
      held.textContent = el.textContent;
      const cs = getComputedStyle(el);
      held.style.font = cs.font;
      held.style.color = cs.color;
      held.style.left = `${r.l}px`;
      held.style.top = `${r.t}px`;
      stage.append(held);
      el.style.visibility = "hidden";
      const at = () => ({ x: A.x + HAND_UP_R.x - lx, y: A.y + HAND_UP_R.y - ly });
      // Pluck it.
      await tween(
        260,
        (t) => {
          const h = at();
          held.style.translate = `${h.x * easeOut(t)}px ${h.y * easeOut(t)}px`;
        },
        sig,
      );
      const hold = () => {
        const h = at();
        held.style.translate = `${h.x}px ${h.y}px`;
      };
      pose({ face: "happy", look: { x: 0, y: 0 } });
      A.sayLeft = true;
      A.say = "mine!";
      await wait(700, sig);
      A.say = "";
      A.sayLeft = false;
      // Carry it a few letters along the line.
      await walkOn(Math.max(floor.l + 4 - CX, A.x - 26), sig, { carry: hold, keepR: true });
      pose({ face: "wink", look: { x: 1, y: -1 } });
      await wait(500, sig);
      // Throw it home.
      const from = at();
      pose({ face: "talk" });
      await tween(
        620,
        (t) => {
          const e = easeOut(t);
          held.style.translate = `${from.x * (1 - e)}px ${from.y * (1 - e) - 28 * 4 * t * (1 - t)}px`;
          held.style.rotate = `${-360 * e}deg`;
        },
        sig,
      );
      // Home: the real letter takes over again.
      held.remove();
      el.style.visibility = "";
      animateBoth(el, [{ scale: "1.25 0.75" }, { scale: "0.9 1.12" }, { scale: "1" }], { duration: 300, easing: "ease-out" });
      pose({ r: "up", face: "happy", look: { x: 0, y: 0 } });
      await say("ta-da", 800, sig);
      pose({ r: "down", face: "grin" });
      A.autoLook = true;
      await walkOn(floor.l + 6 - CX, sig);
      await hopDown(sig);
    };

    // "developer" as a trampoline: each landing squashes the word, each
    // spring sends him higher, the last one into a flip.
    const bounce: Gag = async (sig) => {
      const w = word();
      const role = w?.closest<HTMLElement>(".role");
      if (!floor.ok || !w || !role) return;
      const r = rel(w);
      const spot = r.l + r.w / 2 - CX;
      await hopOnto(floor.l + 6 - CX, sig);
      await walkOn(spot, sig);
      A.autoLook = false;
      pose({ look: { x: 0, y: 1 } });
      await wait(400, sig);
      role.style.transformOrigin = "50% 100%";
      const base = A.y;
      // Never so high that his head leaves the page.
      const ceiling = -(zone.getBoundingClientRect().top + window.scrollY) - 2;
      const heights = [8, 14, 20].map((h) => Math.min(h, base - ceiling));
      for (let i = 0; i < heights.length; i++) {
        // Down into the word...
        pose({ legs: "stand", l: "down", r: "down", face: "talk" });
        await tween(
          130,
          (t) => {
            A.y = base + 3 * t;
            role.style.scale = `${1 + 0.06 * t} ${1 - 0.22 * t}`;
          },
          sig,
        );
        // ...and the word throws him up.
        role.style.scale = "";
        animateBoth(role, [{ scale: "0.96 1.12" }, { scale: "1.02 0.97" }, { scale: "1" }], { duration: 320, easing: "ease-out" });
        if (i === 0) A.say = "boing";
        const last = i === heights.length - 1;
        pose({ legs: "tuck", l: "up", r: "up", face: "happy" });
        await tween(
          360 + i * 70,
          (t) => {
            A.y = base - heights[i] * 4 * t * (1 - t);
            if (last) A.rot = -360 * easeOut(t);
          },
          sig,
        );
        A.y = base;
        A.rot = 0;
        if (i === 0) A.say = "";
      }
      role.style.transformOrigin = "";
      await land(sig);
      pose({ l: "down", r: "up", face: "happy", look: { x: 0, y: 0 } });
      await say("ta-da", 800, sig);
      pose({ r: "down", face: "grin" });
      A.autoLook = true;
      await walkOn(floor.l + 6 - CX, sig);
      await hopDown(sig);
    };

    const hang: Gag = async (sig) => {
      if (window.scrollY > 2) return;
      const above = -(zone.getBoundingClientRect().top + AH + 20);
      // Leap up and out of the page.
      await jump(A.x, above, 0, 380, sig);
      A.flipY = true;
      A.x = Math.min(geo.roamMax, geo.textR + 20);
      A.autoLook = false;
      pose({ look: { x: 0, y: -1 }, l: "down", r: "down", legs: "stand", face: "grin" });
      const lowY = geo.standY - 14;
      await tween(
        900,
        (t) => {
          // a little bounce at the end of the thread
          const e = t < 0.8 ? easeOut(t / 0.8) : 1 + Math.sin(((t - 0.8) / 0.2) * Math.PI) * 0.04;
          A.y = above + (lowY - above) * e;
        },
        sig,
      );
      pose({ l: "out", r: "out", face: "happy" });
      await say("boo!", 900, sig);
      pose({ l: "wave", r: "down", face: "grin" });
      await wait(500, sig);
      pose({ l: "up" });
      await wait(250, sig);
      await tween(500, (t) => (A.y = lowY + (above - lowY) * easeIn(t)), sig);
      A.flipY = false;
      A.x = geo.homeX;
      pose({ l: "down", r: "down", look: { x: 0, y: 1 } });
      await tween(420, (t) => (A.y = above + (geo.standY - above) * easeIn(t)), sig);
      await land(sig);
      A.autoLook = true;
    };

    /* The portable hole. He pulls it from a pocket and throws it down. */
    const easeBack = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
    const dig = async (sig: AbortSignal, quick = false) => {
      A.hole.x = A.x + CX;
      if (!quick) {
        pose({ r: "low", face: "wink", look: { x: 0, y: 1 } });
        await wait(320, sig);
        pose({ r: "out" });
        await wait(120, sig);
      }
      await tween(quick ? 120 : 300, (t) => (A.hole.s = easeBack(t)), sig);
      A.hole.s = 1;
      pose({ r: "down" });
    };
    const pocket = async (sig: AbortSignal) => {
      pose({ r: "low", look: { x: 0, y: 1 } });
      await wait(160, sig);
      await tween(240, (t) => (A.hole.s = 1 - easeIn(t)), sig);
      A.hole.s = 0;
      pose({ r: "down", look: { x: 0, y: 0 } });
    };
    // Rows from the top of the sprite to just under his eyes.
    const EYES = FEET - 11 * CELL;
    const drop = async (sig: AbortSignal, ms: number) => {
      // A little hop, then straight down through the hole.
      const y0 = A.y;
      pose({ legs: "tuck", l: "up", r: "up" });
      await tween(140, (t) => (A.y = y0 - 6 * Math.sin(t * Math.PI)), sig);
      A.y = y0;
      await tween(ms, (t) => (A.sink = (FEET + 6) * easeIn(t)), sig);
      pose({ legs: "stand", l: "down", r: "down" });
    };
    const climbOut = async (sig: AbortSignal) => {
      pose({ l: "up", r: "up", face: "happy", legs: "tuck" });
      await tween(220, (t) => (A.sink = EYES * (1 - easeOut(t))), sig);
      A.sink = 0;
      await jump(A.x, A.y, 8, 240, sig);
      await land(sig);
    };

    const peek: Gag = async (sig) => {
      A.autoLook = false;
      await dig(sig);
      await drop(sig, 260);
      await wait(rand(700, 1300), sig);
      // Eyes over the rim: left, right, then at you.
      pose({ face: "grin", look: { x: -1, y: -1 } });
      await tween(460, (t) => (A.sink = FEET + 6 - (FEET + 6 - EYES) * easeOut(t)), sig);
      await wait(600, sig);
      pose({ look: { x: 1, y: -1 } });
      await wait(600, sig);
      pose({ look: { x: 0, y: 0 } });
      await wait(300, sig);
      A.say = "ha!";
      await climbOut(sig);
      await wait(400, sig);
      A.say = "";
      pose({ l: "down", r: "down", face: "grin" });
      await pocket(sig);
      A.autoLook = true;
    };

    const chant: Gag = async (sig) => {
      const steps: [string, Arm, Arm][] = [
        ["O", "up", "up"],
        ["H", "out", "out"],
        ["I", "down", "up"],
        ["O", "up", "up"],
      ];
      A.autoLook = false;
      pose({ look: { x: 0, y: 0 } });
      for (const [letter, l, r] of steps) {
        pose({ l, r, face: "talk" });
        A.say = letter;
        await jump(A.x, A.y, 4, 200, sig);
        pose({ legs: "stand", face: "grin" });
        await wait(380, sig);
      }
      A.say = "";
      pose({ l: "down", r: "down", face: "happy" });
      await wait(500, sig);
      pose({ face: "grin" });
      A.autoLook = true;
    };

    const backflipMove = async (sig: AbortSignal) => {
      const y0 = A.y;
      pose({ legs: "tuck", l: "up", r: "up", face: "happy" });
      await tween(
        560,
        (t) => {
          A.y = y0 - 26 * 4 * t * (1 - t);
          A.rot = -360 * easeOut(t);
        },
        sig,
      );
      A.rot = 0;
      A.y = y0;
      await land(sig);
      pose({ l: "down", r: "down" });
    };
    const backflip: Gag = async (sig) => {
      A.say = "wheee";
      await backflipMove(sig);
      await say("ta-da", 600, sig);
      pose({ face: "grin" });
    };

    const shy: Gag = async (sig) => {
      A.autoLook = false;
      pose({ face: "surprise", l: "out", r: "out" });
      A.say = "eep!";
      await dig(sig, true);
      await drop(sig, 160);
      A.say = "";
      // Wait in the hole until the pointer has gone.
      const t0 = performance.now();
      while (performance.now() - t0 < 4000) {
        await wait(120, sig);
        if (headDistance() > 90) break;
      }
      pose({ face: "curious", look: { x: 0, y: -1 } });
      await tween(420, (t) => (A.sink = FEET + 6 - (FEET + 6 - EYES) * easeOut(t)), sig);
      A.autoLook = true;
      await wait(900, sig);
      await climbOut(sig);
      pose({ l: "down", r: "down", face: "grin" });
      await pocket(sig);
    };

    const surprised = (text: string, ms = 900): Gag => async (sig) => {
      pose({ l: "out", r: "out", face: "surprise" });
      A.say = text;
      await jump(A.x, A.y, 6, 240, sig);
      await land(sig);
      await wait(ms, sig);
      A.say = "";
      pose({ l: "down", r: "down", face: "grin" });
    };
    const cheer = (text: string): Gag => async (sig) => {
      pose({ l: "up", r: "up", face: "happy" });
      A.say = text;
      await jump(A.x, A.y, 8, 300, sig);
      await land(sig);
      await wait(700, sig);
      A.say = "";
      pose({ l: "down", r: "down", face: "grin" });
    };

    /* Running gags: one at a time; a reaction cuts in. */
    let current: AbortController | null = null;
    const goHome = async () => {
      const sig = new AbortController().signal;
      tidy();
      measure();
      if (Math.abs(A.x - geo.homeX) > 1 || Math.abs(A.y - geo.standY) > 1) {
        await jump(geo.homeX, geo.standY, 14, 320, sig);
        await land(sig);
      }
      A.x = geo.homeX;
      A.y = geo.standY;
    };
    const run = async (gag: Gag) => {
      if (A.busy) return;
      const ctl = new AbortController();
      current = ctl;
      A.busy = true;
      measure();
      try {
        await gag(ctl.signal);
      } catch (e) {
        if (!(e instanceof Abort)) console.error(e);
      }
      await goHome();
      tidy();
      A.busy = false;
      if (current === ctl) current = null;
    };
    const interrupt = () => current?.abort();
    const react = async (gag: Gag) => {
      if (reduced() || !watch.visible) return;
      if (A.busy) {
        interrupt();
        while (A.busy) await frame();
      }
      run(gag);
    };

    const calm = (now: number) =>
      !reduced() &&
      watch.visible &&
      !document.hidden &&
      !A.busy &&
      !watch.overName &&
      !watch.focusEl &&
      !watch.building &&
      !sleeping(now);

    const GAGS: [Gag, () => boolean][] = [
      [stroll, () => floor.ok],
      [steal, () => floor.ok],
      [bounce, () => floor.ok && !!word()],
      [hang, () => window.scrollY <= 2],
      [peek, () => true],
      [chant, () => true],
    ];
    let lastGag = -1;
    const director = async () => {
      const sig = life.signal;
      try {
        await wait(400, sig);
        if (!reduced()) await run(greet);
        for (;;) {
          // Often enough that a visitor sees him at it within a few seconds.
          await wait(rand(3500, 7000), sig);
          if (!calm(performance.now())) continue;
          const options = GAGS.map((g, i) => i).filter((i) => i !== lastGag && GAGS[i][1]());
          const i = options[Math.floor(Math.random() * options.length)];
          if (i === undefined) continue;
          lastGag = i;
          await run(GAGS[i][0]);
        }
      } catch {
        /* unmounted */
      }
    };

    const headDistance = () => {
      const z = zone.getBoundingClientRect();
      const hx = z.left + A.x + CX;
      const hy = z.top + A.y + 18 * (A.flipY ? 2 : 1);
      return Math.hypot(watch.pointer.x - hx, watch.pointer.y - hy);
    };

    /* Listening to the visitor. */
    const on = <K extends keyof WindowEventMap>(t: K, f: (e: WindowEventMap[K]) => void, o?: AddEventListenerOptions) =>
      window.addEventListener(t, f, { ...o, signal: life.signal });

    const wake = (now: number) => {
      const was = sleeping(now);
      watch.activeAt = now;
      if (was) react(surprised("huh?!", 500));
    };

    on(
      "pointermove",
      (e) => {
        const now = performance.now();
        wake(now);
        kick();
        watch.pointer = { x: e.clientX, y: e.clientY };
        watch.pointerAt = now;
        const z = zone.getBoundingClientRect();
        const vx = e.clientX - (z.left + A.x + CX);
        const vy = e.clientY - (z.top + A.y + 18);
        const far = Math.hypot(vx, vy) > 20;
        watch.look = far
          ? { x: Math.abs(vx) > 26 + Math.abs(vy) * 0.2 ? Math.sign(vx) : 0, y: vy > 46 ? 1 : vy < -46 ? -1 : 0 }
          : { x: 0, y: 0 };
        // Reach for him and he may duck.
        if (calm(now) && now - watch.lastShy > 9000 && headDistance() < 30 && Math.random() < 0.6) {
          watch.lastShy = now;
          run(shy);
        }
      },
      { passive: true },
    );
    on("pointerover", (e) => {
      const t = e.target as Element | null;
      const over = !!t?.closest(".identity");
      if (over && !watch.overName) {
        watch.overName = true;
        interrupt();
        if (!reduced()) {
          const id = zone.querySelector<HTMLElement>(".identity");
          id?.removeAttribute("data-wave");
          void id?.offsetWidth;
          id?.setAttribute("data-wave", "");
        }
      } else if (!over) watch.overName = false;
    });
    on("keydown", (e) => {
      const now = performance.now();
      wake(now);
      if (isField(e.target as Element)) watch.talkUntil = now + 160;
    });
    on("focusin", (e) => {
      if (isField(e.target as Element)) {
        watch.focusEl = e.target as HTMLElement;
        interrupt();
      }
    });
    on("focusout", () => {
      watch.focusEl = null;
    });
    on(
      "scroll",
      () => {
        const now = performance.now();
        wake(now);
        const y = window.scrollY;
        if (y !== watch.lastY) {
          if (now - watch.scrollUntil > 900) watch.scrollRun = now;
          watch.scrollUntil = now + 500;
        }
        watch.lastY = y;
        // Back at the top after reading a long way down: he says so, where
        // the name can be seen again.
        watch.deepest = Math.max(watch.deepest, y);
        if (y < 60 && watch.deepest > window.innerHeight * 1.5) {
          watch.deepest = 0;
          setWord("reader", 3000);
        }
      },
      { passive: true },
    );
    on("copy", () => {
      wake(performance.now());
      setWord("copy editor", 2600);
      react(cheer("nice"));
    });
    on("cl:theme" as keyof WindowEventMap, () => {
      const look = root.getAttribute("data-look") === "grid" ? "grid" : root.getAttribute("data-theme");
      lastKey = "";
      setWord(look === "grid" ? "pixel pusher" : look === "dark" ? "night owl" : "early bird", 2800);
      react(surprised(look === "dark" ? "lights!" : "whoa!"));
    });
    on("resize", () => {
      interrupt();
      measure();
    });
    actor.addEventListener(
      "click",
      () => {
        watch.activeAt = performance.now();
        react(backflip);
      },
      { signal: life.signal },
    );
    document.addEventListener(
      "visibilitychange",
      () => {
        if (document.hidden) interrupt();
        else {
          watch.activeAt = performance.now();
          kick();
        }
      },
      { signal: life.signal },
    );

    const mo = new MutationObserver(() => {
      const b = root.hasAttribute("data-build");
      if (b !== watch.building) {
        watch.building = b;
        if (b) interrupt();
      }
      lastKey = ""; // theme may have changed: repaint
      paintHole(holeBack, holeFront);
    });
    mo.observe(root, { attributes: true, attributeFilter: ["data-build", "data-theme", "data-look"] });

    const io = new IntersectionObserver(([e]) => {
      watch.visible = e.isIntersecting;
      if (!watch.visible) interrupt();
      kick();
    });
    io.observe(zone);

    // In development, gags can be run by name from the console:
    // __brutus("steal"). Handy for tuning timing.
    if (process.env.NODE_ENV !== "production") {
      const named: Record<string, Gag> = { greet, stroll, steal, bounce, hang, peek, chant, backflip, shy };
      (window as unknown as { __brutus?: (n: string) => void }).__brutus = (n) => named[n] && react(named[n]);
    }

    kick();
    director();

    return () => {
      life.abort();
      interrupt();
      cancelAnimationFrame(raf);
      mo.disconnect();
      io.disconnect();
      tidy();
    };
  }, []);

  return (
    <>
    <div className="brutus-say" aria-hidden="true" />
    <div ref={stageRef} className="brutus-stage" aria-hidden="true">
      <div className="brutus-thread" />
      <canvas className="brutus-hole" style={{ width: HOLE_W, height: HOLE_H }} />
      <div className="brutus-actor" style={{ width: AW, height: AH }}>
        <canvas style={{ width: AW, height: AH }} />
      </div>
      <canvas className="brutus-rim" style={{ width: HOLE_W, height: HOLE_H }} />
    </div>
    </>
  );
}

/* Once the name has scrolled away, a small Brutus climbs down the theme
   cord and hangs from its pull. He swings with it, kicks his legs, looks
   alarmed when you pull, and climbs back up when you return to the top. */
export function BrutusRide({ cell = 1.2 }: { cell?: number }) {
  React.useEffect(() => {
    const header = document.querySelector<HTMLElement>(".site-header");
    const bead = header?.querySelector<HTMLElement>(".cord-bead");
    const cord = bead?.closest<HTMLElement>(".cord");
    if (!header || !bead || !cord) return;
    const el = document.createElement("span");
    el.className = "brutus-ride";
    el.setAttribute("aria-hidden", "true");
    const canvas = document.createElement("canvas");
    canvas.style.width = `${W * cell}px`;
    canvas.style.height = `${H * cell}px`;
    el.style.width = `${W * cell}px`;
    el.style.marginLeft = `${(-W * cell) / 2}px`;
    el.append(canvas);
    // He talks here too: a small bubble beside him.
    const say = document.createElement("span");
    say.className = "brutus-say ride-say";
    el.append(say);
    bead.append(el);

    const HIDE = 190; // far enough up the chain to be off the top of the screen
    let y = -HIDE;
    let last = 0;
    let key = "";
    let raf = 0;
    let blinkUntil = 0;
    let nextBlink = performance.now() + 2000;
    let cheerUntil = 0;
    let swing = cord.dataset.swing;
    // Little routines while he hangs, so it is clear he is alive.
    type Act = "wave" | "pump" | "doze" | "climb" | "peek" | "hint";
    let act: { kind: Act; start: number; until: number } | null = null;
    let nextAct = 0;
    let lastAct: Act | null = null;
    let hinted = false;
    let wasOut = false;
    let line = "";
    let lastLine = -Infinity;
    let lineUntil = 0;
    const speak = (text: string, now: number, ms: number) => {
      line = text;
      lineUntil = now + ms;
    };
    const LINES: Record<Act, string[]> = {
      wave: ["hi!", "hey there", "o-h!", "still here"],
      pump: ["wheee", "higher!", "look, no hands"],
      doze: ["z z", "five more minutes"],
      climb: ["hup", "almost…", "nope, too high"],
      peek: ["hm?", "what's down there?", "nice page"],
      hint: ["tug me!", "pull the cord", "go on, pull"],
    };
    // A few lines about whichever theme he is hanging in.
    const themeLine = () => {
      const root = document.documentElement;
      if (root.getAttribute("data-look") === "grid") return pick(["nice grid", "measuring up", "pixel-perfect"]);
      if (root.getAttribute("data-theme") === "dark") return pick(["dark up here", "night shift"]);
      return pick(["bright today", "tug for night"]);
    };
    const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];
    const look = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const vx = e.clientX - (r.left + r.width / 2);
      const vy = e.clientY - (r.top + 10);
      look.x = Math.abs(vx) > 24 ? Math.sign(vx) : 0;
      look.y = vy > 40 ? 1 : vy < -40 ? -1 : 0;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(50, now - (last || now));
      last = now;
      const calm = reduced();
      const out = header.hasAttribute("data-scrolled");
      const target = out ? 0 : -HIDE;
      const climbing = Math.abs(target - y) > 0.5;
      if (calm) y = target;
      else if (climbing) y += Math.sign(target - y) * Math.min(Math.abs(target - y), (dt / 1000) * (out ? 260 : 320));
      if (cord.dataset.swing !== swing) {
        swing = cord.dataset.swing;
        cheerUntil = now + 1300;
        act = null;
      }
      // Arriving: settle, then (once) tell people the cord does something.
      if (out && !wasOut) nextAct = now + 1600;
      wasOut = out;
      if (!out) act = null;
      const free = out && !climbing && !calm && !cord.hasAttribute("data-held") && now >= cheerUntil;
      if (free && !act && now >= nextAct) {
        const kinds: Act[] = ["wave", "pump", "doze", "climb", "peek"];
        const kind: Act = !hinted ? "hint" : pick(kinds.filter((k) => k !== lastAct));
        hinted = true;
        lastAct = kind;
        const len = kind === "doze" ? 2800 : kind === "pump" ? 2400 : kind === "climb" ? 1800 : 2200;
        act = { kind, start: now, until: now + len };
        // He talks now and then, not every time: never twice within a few
        // seconds, and only on some routines (the first hint always).
        if (kind === "hint" || (now - lastLine > 9000 && Math.random() < 0.45)) {
          const l = kind !== "hint" && Math.random() < 0.3 ? themeLine() : pick(LINES[kind]);
          speak(l, now, Math.min(len, 1600));
          lastLine = now;
        }
      }
      if (act && (now >= act.until || !free)) {
        act = null;
        nextAct = now + rand(3000, 5500);
      }
      if (now > nextBlink) {
        blinkUntil = now + 140;
        nextBlink = now + rand(2500, 5500);
      }
      const held = cord.hasAttribute("data-held");
      const hand = Math.floor(now / 140) % 2 === 0;
      const kick = Math.floor(now / 520) % 4;
      let p: Pose;
      if (climbing) p = { l: hand ? "hang" : "reach", r: hand ? "reach" : "hang", legs: hand ? "stepA" : "stepB", face: "grin", look: { x: 0, y: out ? 1 : -1 } };
      else if (held) p = { l: "hang", r: "hang", legs: "tuck", face: "surprise", look: { x: 0, y: 1 } };
      else if (now < cheerUntil) p = { l: "hang", r: hand ? "wave" : "hang", legs: hand ? "stepA" : "stepB", face: "happy", look: { x: 0, y: 0 } };
      else if (act) {
        const t = now - act.start;
        const beat = Math.floor(t / 180) % 2 === 0;
        if (act.kind === "wave" || act.kind === "hint")
          p = { l: "hang", r: beat ? "wave" : "up", legs: "stand", face: act.kind === "hint" ? "talk" : "happy", look: { x: act.kind === "hint" ? 0 : 1, y: act.kind === "hint" ? 1 : 0 } };
        else if (act.kind === "pump") p = { l: "hang", r: "hang", legs: Math.floor(t / 300) % 2 ? "tuck" : "stand", face: "happy", look: { x: 0, y: 0 } };
        else if (act.kind === "doze") p = { l: "hang", r: "hang", legs: "stand", face: "sleep", look: { x: 0, y: 0 } };
        else if (act.kind === "climb") p = { l: beat ? "hang" : "reach", r: beat ? "reach" : "hang", legs: beat ? "stepA" : "stepB", face: "grin", look: { x: 0, y: -1 } };
        else p = { l: "hang", r: "hang", legs: "stand", face: "curious", look: { x: t < 900 ? -1 : 1, y: 0 } };
      } else
        p = {
          l: "hang",
          r: "hang",
          legs: kick === 1 ? "stepA" : kick === 3 ? "stepB" : "stand",
          face: now < blinkUntil ? "blink" : "grin",
          look: calm ? { x: 0, y: 0 } : { ...look },
        };
      const k = poseKey(p);
      if (k !== key) {
        key = k;
        paint(canvas, p, cell);
      }
      // A gentle pendulum while he hangs; the cord's own swing carries him too.
      const pumping = act?.kind === "pump";
      const sway = climbing || calm ? 0 : Math.sin(now / (pumping ? 300 : 620)) * (pumping ? 10 : 3);
      // Climbing a little way up the chain, then sliding back down.
      let lift = 0;
      if (act?.kind === "climb") {
        const u = (now - act.start) / (act.until - act.start);
        lift = u < 0.7 ? -16 * (u / 0.7) : -16 * (1 - (u - 0.7) / 0.3);
      }
      el.style.transform = `translateY(${y + lift}px) rotate(${sway}deg)`;
      const showing = now < lineUntil && out && !climbing;
      if (showing && say.textContent !== line) say.textContent = line;
      say.toggleAttribute("data-show", showing);
      el.style.visibility = y <= -HIDE + 1 ? "hidden" : "visible";
    };
    raf = requestAnimationFrame(loop);
    const repaint = () => {
      key = "";
      // A word on the theme he has just been pulled into.
      const root = document.documentElement;
      const look = root.getAttribute("data-look") === "grid" ? "grid" : root.getAttribute("data-theme");
      if (header.hasAttribute("data-scrolled"))
        speak(look === "grid" ? "pixels!" : look === "dark" ? "lights out" : "morning!", performance.now(), 1500);
    };
    window.addEventListener("cl:theme", repaint);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("cl:theme", repaint);
      el.remove();
    };
  }, [cell]);
  return null;
}
