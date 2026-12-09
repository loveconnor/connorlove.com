"use client";

import * as React from "react";
import { Volume2, VolumeX } from "honestui/icons";

/*
  Interface sound, synthesized in the browser: no audio files.

  Off by default, and the choice persists. Everything runs through one bus,
  a gentle compressor with a short generated room behind it, so the sounds
  sit together like one instrument. Each kind of interaction has its own voice:

    press   a tactile click with a little body under it
    page    a soft paper swish when a link leaves for another page
    send    two rising notes, for the composer
    copy    a bright pop
    tab     a short airy sweep
    detent  slider steps, pitched by position
    key     a very quiet keystroke while typing
    chain   the theme cord's ball chain, rattling as it is pulled
    switch  the lamp switch catching
    note    one note of a pentatonic scale (the welcome when sound turns on)
*/

export type SoundKind =
  | "press"
  | "page"
  | "send"
  | "copy"
  | "tab"
  | "detent"
  | "key"
  | "chain"
  | "switch"
  | "toggle"
  | "tick"
  | "note";

const KEY = "cl:sound";
let ctx: AudioContext | null = null;
let bus: GainNode | null = null;
let room: GainNode | null = null;
let noiseBuf: AudioBuffer | null = null;
let enabled = false;
const listeners = new Set<() => void>();

function audio() {
  if (!ctx) {
    ctx = new AudioContext();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 3;
    comp.attack.value = 0.002;
    comp.release.value = 0.12;
    bus = ctx.createGain();
    bus.gain.value = 0.9;
    bus.connect(comp).connect(ctx.destination);

    // A small room: decaying stereo noise as an impulse response.
    const len = Math.floor(ctx.sampleRate * 0.9);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3.2;
    }
    const verb = ctx.createConvolver();
    verb.buffer = ir;
    room = ctx.createGain();
    room.gain.value = 0.22;
    room.connect(verb).connect(bus);

    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const n = noiseBuf.getChannelData(0);
    for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

type ToneOpts = { type?: OscillatorType; from: number; to?: number; ms: number; gain: number; at?: number; wet?: number; attack?: number };

function tone({ type = "sine", from, to = from, ms, gain, at = 0, wet = 0, attack = 0.005 }: ToneOpts) {
  const a = audio();
  const t = a.currentTime + at;
  const end = t + ms / 1000;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, end);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, end);
  osc.connect(g);
  g.connect(bus!);
  if (wet) {
    const s = a.createGain();
    s.gain.value = wet;
    g.connect(s).connect(room!);
  }
  osc.start(t);
  osc.stop(end + 0.03);
}

type NoiseOpts = {
  ms: number;
  gain: number;
  filter?: BiquadFilterType;
  freq: number;
  freqTo?: number;
  q?: number;
  at?: number;
  wet?: number;
  attack?: number;
};

function noise({ ms, gain, filter = "bandpass", freq, freqTo = freq, q = 1, at = 0, wet = 0, attack = 0.002 }: NoiseOpts) {
  const a = audio();
  const t = a.currentTime + at;
  const end = t + ms / 1000;
  const src = a.createBufferSource();
  src.buffer = noiseBuf;
  src.playbackRate.value = 0.8 + Math.random() * 0.4;
  const f = a.createBiquadFilter();
  f.type = filter;
  f.Q.value = q;
  f.frequency.setValueAtTime(freq, t);
  if (freqTo !== freq) f.frequency.exponentialRampToValueAtTime(freqTo, end);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, end);
  src.connect(f).connect(g);
  g.connect(bus!);
  if (wet) {
    const s = a.createGain();
    s.gain.value = wet;
    g.connect(s).connect(room!);
  }
  src.start(t, Math.random() * 0.5);
  src.stop(end + 0.03);
}

const jitter = (v: number, amt = 0.06) => v * (1 + (Math.random() * 2 - 1) * amt);

// A major pentatonic from A3: any run of notes sounds settled.
const SCALE = [220, 246.94, 277.18, 329.63, 369.99];
const pent = (i: number) => SCALE[i % 5] * 2 ** Math.floor(i / 5);

let lastKey = 0;
let lastDetent = 0;

export function play(kind: SoundKind = "press", value = 0) {
  if (!enabled) return;
  const now = performance.now();
  switch (kind) {
    case "press":
    case "tick":
      // A warm wooden tap: a pitched body that drops, no noise burst.
      tone({ from: jitter(620, 0.04), to: 330, ms: 70, gain: 0.05, attack: 0.003, wet: 0.25 });
      tone({ type: "triangle", from: jitter(1240, 0.04), to: 900, ms: 40, gain: 0.012, attack: 0.003 });
      break;
    case "page":
      noise({ ms: 260, gain: 0.03, freq: 900, freqTo: 3800, q: 0.8, attack: 0.08, wet: 0.5 });
      tone({ from: 330, to: 340, ms: 220, gain: 0.012, at: 0.06, wet: 0.6 });
      break;
    case "send":
      tone({ from: pent(5), ms: 260, gain: 0.05, wet: 0.7 });
      tone({ from: pent(7), ms: 420, gain: 0.045, at: 0.09, wet: 0.9 });
      tone({ type: "triangle", from: pent(12), ms: 300, gain: 0.012, at: 0.09, wet: 1 });
      break;
    case "copy":
      tone({ from: 880, to: 1320, ms: 70, gain: 0.05, wet: 0.4 });
      tone({ from: 1760, ms: 160, gain: 0.02, at: 0.06, wet: 0.8 });
      break;
    case "tab":
      noise({ ms: 140, gain: 0.03, freq: 1800, freqTo: 4200, q: 1.4, attack: 0.03 });
      tone({ from: 600, to: 760, ms: 80, gain: 0.018 });
      break;
    case "detent":
      if (now - lastDetent < 28) return;
      lastDetent = now;
      // value: 0..1 position along the slider.
      noise({ ms: 12, gain: 0.04, freq: 2600 + value * 2400, q: 8 });
      tone({ from: 300 + value * 500, ms: 25, gain: 0.02 });
      break;
    case "key":
      if (now - lastKey < 25) return;
      lastKey = now;
      noise({ ms: 16, gain: 0.03, freq: jitter(2800, 0.25), q: 2.5 });
      tone({ from: jitter(140, 0.15), ms: 30, gain: 0.02 });
      break;
    case "chain":
      for (let i = 0; i < 3; i++) noise({ ms: 10, gain: 0.03, freq: jitter(6000, 0.2), q: 10, at: i * 0.018 + Math.random() * 0.01 });
      break;
    case "switch":
    case "toggle":
      noise({ ms: 14, gain: 0.09, freq: 2400, q: 2 });
      tone({ from: 140, to: 70, ms: 90, gain: 0.08 });
      noise({ ms: 10, gain: 0.04, freq: 5200, q: 6, at: 0.045 });
      tone({ from: 1046.5, ms: 380, gain: 0.012, at: 0.05, wet: 1 });
      break;
    case "note": {
      const f = pent(value + 5);
      tone({ from: f, ms: 700, gain: 0.04, wet: 0.9 });
      tone({ type: "triangle", from: f * 2, ms: 220, gain: 0.01, wet: 0.6 });
      break;
    }
  }
}

function setEnabled(v: boolean) {
  enabled = v;
  try {
    localStorage.setItem(KEY, v ? "1" : "0");
  } catch {}
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

const sliderPos = (el: HTMLInputElement) => {
  const min = Number(el.min || 0);
  const max = Number(el.max || 100);
  return max > min ? (Number(el.value) - min) / (max - min) : 0;
};

export function SoundToggle() {
  const on = React.useSyncExternalStore(subscribe, () => enabled, () => false);

  React.useEffect(() => {
    try {
      if (localStorage.getItem(KEY) === "1") setEnabled(true);
    } catch {}

    const onPress = (e: PointerEvent) => {
      if (!enabled || e.button !== 0) return;
      const el = (e.target as HTMLElement).closest<HTMLElement>("button, a, [role='button'], summary");
      if (!el || el.hasAttribute("disabled") || el.dataset.sound === "off") return;
      if (el.dataset.sound === "send") return play("send");
      if (el.dataset.sound === "copy" || el.closest(".email-copy, .wb-swatch")) return play("copy");
      if (el.getAttribute("role") === "tab") return play("tab");
      const a = el.closest("a");
      if (a && a.origin === location.origin && a.pathname !== location.pathname && !a.hash) return play("page");
      play("press");
    };

    const onKey = (e: KeyboardEvent) => {
      if (!enabled || e.metaKey || e.ctrlKey || e.key.length > 1 && e.key !== "Backspace") return;
      const t = e.target as HTMLElement;
      if (t.matches("textarea, input:not([type='range'])")) play("key");
    };

    const onInput = (e: Event) => {
      if (!enabled) return;
      const t = e.target as HTMLInputElement;
      if (t.matches("input[type='range']")) play("detent", sliderPos(t));
    };

    // Suspend the audio engine while the tab is hidden.
    const onVis = () => {
      if (!ctx) return;
      if (document.hidden) void ctx.suspend();
      else if (enabled) void ctx.resume();
    };

    document.addEventListener("pointerdown", onPress, { capture: true, passive: true });
    document.addEventListener("keydown", onKey, { capture: true });
    document.addEventListener("input", onInput, { capture: true });
    document.addEventListener("visibilitychange", onVis);
    return () => {
      document.removeEventListener("pointerdown", onPress, { capture: true });
      document.removeEventListener("keydown", onKey, { capture: true });
      document.removeEventListener("input", onInput, { capture: true });
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <button
      type="button"
      className="icon-btn sound-btn"
      data-sound="off"
      data-on={on ? "" : undefined}
      aria-pressed={on}
      aria-label="Interface sounds"
      title={on ? "Sounds on" : "Sounds off. Turn on to hear the site"}
      onClick={() => {
        setEnabled(!on);
        if (!on) {
          // A short welcome: three notes up the scale.
          play("note", 0);
          setTimeout(() => play("note", 2), 90);
          setTimeout(() => play("note", 4), 180);
        }
      }}
    >
      {on ? <Volume2 className="size-[18px]" aria-hidden="true" /> : <VolumeX className="size-[18px]" aria-hidden="true" />}
    </button>
  );
}
