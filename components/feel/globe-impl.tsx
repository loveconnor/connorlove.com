"use client";

import * as React from "react";
import { LAND } from "./globe-land";

const COLUMBUS = { lat: 39.96, lng: -83.0 };
const RAD = Math.PI / 180;
const TILT = -6 * RAD; // tipped so Columbus sits high on the visible cap
// Colors come from the page's theme tokens, read at draw time.
const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

// Unit vectors for every land dot, computed once.
const N = LAND.length / 2;
const PX = new Float32Array(N);
const PY = new Float32Array(N);
const PZ = new Float32Array(N);
for (let i = 0; i < N; i++) {
  const lat = (LAND[i * 2] / 10) * RAD;
  const lng = (LAND[i * 2 + 1] / 10) * RAD;
  PX[i] = Math.cos(lat) * Math.sin(lng);
  PY[i] = Math.sin(lat);
  PZ[i] = Math.cos(lat) * Math.cos(lng);
}

/**
 * A dotted globe of the continents, drawn on a 2D canvas. It rests with
 * Columbus facing the viewer; dragging turns it, with a little inertia.
 * It only draws while something changes.
 */
export default function GlobeImpl() {
  const canvas = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let yaw = -COLUMBUS.lng * RAD - 8 * RAD;
    let vel = 0;
    let frame = 0;
    let w = 0;
    let h = 0;
    let dpr = 1;

    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = el.clientWidth;
      h = el.clientHeight;
      // Only the top of the globe shows, so the canvas holds just that slice.
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      draw();
    };

    const project = (x: number, y: number, z: number) => {
      // Turn around the pole, then tip the pole toward the viewer.
      const c = Math.cos(yaw);
      const s = Math.sin(yaw);
      const x1 = x * c + z * s;
      const z1 = -x * s + z * c;
      const ct = Math.cos(TILT);
      const st = Math.sin(TILT);
      const y2 = y * ct - z1 * st;
      const z2 = y * st + z1 * ct;
      return [x1, y2, z2] as const;
    };

    function draw() {
      if (!w || !h) return;
      const R = (w / 2) * 0.96;
      const cx = w / 2;
      const cy = w / 2;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, w, h);
      const ink = token("--ink") || "#191c1a";
      const accent = token("--focus") || "#2457d6";
      const surface = token("--surface") || "#ffffff";
      const tint = token("--tint") || "#eff1ed";

      // The sphere itself: a faint disc with a soft rim.
      const g = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R);
      g.addColorStop(0, surface);
      g.addColorStop(1, tint);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();
      // A cool highlight follows the upper arc, tapering off on the far side.
      const light = ctx.createRadialGradient(cx - R * 0.38, cy - R * 0.92, 0, cx - R * 0.38, cy - R * 0.92, R * 1.28);
      light.addColorStop(0, accent);
      light.addColorStop(1, "transparent");
      ctx.globalAlpha = 0.1;
      ctx.fillStyle = light;
      ctx.fill();
      ctx.globalAlpha = 0.14;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = ink;

      const dot = Math.max(1, w / 380);
      for (let i = 0; i < N; i++) {
        const [x, y, z] = project(PX[i], PY[i], PZ[i]);
        if (z <= 0 || cy - y * R > h + dot) continue;
        // Dots fade and shrink toward the rim, like a lit sphere.
        ctx.globalAlpha = Math.min(1, z * 8) * (0.18 + 0.65 * z - 0.05 * x);
        ctx.beginPath();
        ctx.arc(cx + x * R, cy - y * R, dot * (0.55 + 0.45 * z), 0, Math.PI * 2);
        ctx.fill();
      }

      // Columbus.
      const lat = COLUMBUS.lat * RAD;
      const lng = COLUMBUS.lng * RAD;
      const [mx, my, mz] = project(Math.cos(lat) * Math.sin(lng), Math.sin(lat), Math.cos(lat) * Math.cos(lng));
      ctx.globalAlpha = 1;
      if (mz > 0) {
        const px = cx + mx * R;
        const py = cy - my * R;
        const halo = ctx.createRadialGradient(px, py, dot * 3, px, py, dot * 11);
        halo.addColorStop(0, accent);
        halo.addColorStop(1, "transparent");
        ctx.globalAlpha = 0.38;
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(px, py, dot * 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(px, py, dot * 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = surface;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Ease both ends of the fade and finish before the visible crop.
      const top = h * 0.42;
      const fade = ctx.createLinearGradient(0, top, 0, h * 0.98);
      for (let i = 0; i <= 12; i++) {
        const t = i / 12;
        fade.addColorStop(t, `rgba(0,0,0,${t * t * (3 - 2 * t)})`);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = fade;
      ctx.fillRect(0, top, w, h - top);
      ctx.globalCompositeOperation = "source-over";
    }

    const tick = () => {
      frame = 0;
      if (Math.abs(vel) < 0.0002) return;
      yaw += vel;
      vel *= 0.94;
      draw();
      frame = requestAnimationFrame(tick);
    };

    let dragging = false;
    let lastX = 0;
    const down = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      vel = 0;
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      const step = (dx / w) * Math.PI;
      yaw += step;
      vel = step;
      draw();
    };
    const up = () => {
      if (!dragging) return;
      dragging = false;
      if (!reduce && !frame) frame = requestAnimationFrame(tick);
    };

    // Redraw after a theme change has been applied.
    const onTheme = () => requestAnimationFrame(() => requestAnimationFrame(draw));
    window.addEventListener("cl:theme", onTheme);
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      ro.disconnect();
      window.removeEventListener("cl:theme", onTheme);
      cancelAnimationFrame(frame);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, []);

  return <canvas ref={canvas} className="globe-canvas" />;
}
