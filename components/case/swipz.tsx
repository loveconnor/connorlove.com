"use client";

import * as React from "react";
import Image from "next/image";

const CARDS = [
  { label: "Restaurant", src: "/work/swipz/phone-01-happy-hour.webp", alt: "Swipz on iPhone: a restaurant card with a happy-hour badge" },
  { label: "Details", src: "/work/swipz/phone-02-details.webp", alt: "Swipz on iPhone: a restaurant’s details with price, distance, directions, hours, and a happy-hour deal" },
  { label: "Liked", src: "/work/swipz/phone-03-liked.webp", alt: "Swipz on iPhone: the Liked list of saved restaurants" },
  { label: "Food preferences", src: "/work/swipz/phone-04-dietary.webp", alt: "Swipz on iPhone: food preferences for diet and allergies" },
  { label: "Profile", src: "/work/swipz/phone-05-profile.webp", alt: "Swipz on iPhone: a profile with liked and visited restaurants" },
];

// The preview pages horizontally so vertical gestures can scroll the case study.
export function SwipzDeck() {
  const [top, setTop] = React.useState(0);
  const [dx, setDx] = React.useState(0);
  const [leaving, setLeaving] = React.useState<0 | 1 | -1>(0);
  const [hearts, setHearts] = React.useState<{ id: number; x: number; y: number }[]>([]);
  const drag = React.useRef<{ x: number; y: number; id: number } | null>(null);
  const lastTap = React.useRef<{ time: number; x: number; y: number } | null>(null);
  const heartId = React.useRef(0);
  const [dragging, setDragging] = React.useState(false);

  const next = (dir: 1 | -1) => {
    if (leaving || drag.current) return;
    lastTap.current = null;
    setLeaving(dir);
    setTimeout(() => {
      setTop((t) => (t + dir + CARDS.length) % CARDS.length);
      setLeaving(0);
      setDx(0);
    }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 320);
  };

  const like = (x: number, y: number) => {
    const id = ++heartId.current;
    setHearts((h) => [...h, { id, x, y }]);
    setTimeout(() => setHearts((h) => h.filter((k) => k.id !== id)), 900);
  };

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!e.isPrimary || e.button !== 0 || leaving) return;
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (drag.current?.id === e.pointerId) setDx(e.clientX - drag.current.x);
  };
  const onUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = drag.current;
    if (!start || start.id !== e.pointerId) return;
    drag.current = null;
    setDragging(false);
    const delta = e.clientX - start.x;
    const dy = e.clientY - start.y;
    const previous = lastTap.current;
    lastTap.current = null;
    if (e.type === "pointerup" && Math.abs(delta) > Math.max(70, Math.abs(dy))) {
      next(delta > 0 ? 1 : -1);
      return;
    }
    setDx(0);
    if (e.type !== "pointerup" || Math.hypot(delta, dy) > 10) return;
    if (previous && e.timeStamp - previous.time < 300 &&
        Math.hypot(previous.x - e.clientX, previous.y - e.clientY) < 30) {
      const r = e.currentTarget.getBoundingClientRect();
      like(e.clientX - r.left, e.clientY - r.top);
    } else {
      lastTap.current = { time: e.timeStamp, x: e.clientX, y: e.clientY };
    }
  };

  // Reveal the correct neighboring screen under the moving card.
  const direction = leaving || (dx < 0 ? -1 : 1);
  const order = [0, 1, 2].map((i) => (top + direction * i + CARDS.length) % CARDS.length);
  return (
    <div className="sig-swipz">
      <div className="swipz-preview">
        <p className="t-caption muted" aria-live="polite" aria-atomic="true">
          {top + 1} / {CARDS.length} · {CARDS[top].label}
        </p>
        <div className="swipz-controls">
          <button type="button" className="sig-pill" onClick={() => next(-1)} aria-label="Previous screen">←</button>
          <button type="button" className="sig-pill" onClick={() => next(1)}>
            {top === 0 ? "See details" : "Next screen"} <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
      <div
        className="sig-deck"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        tabIndex={0}
        role="group"
        aria-roledescription="card stack"
        aria-label={`Swipz screen ${top + 1} of ${CARDS.length}. Use left and right arrow keys to change screens.`}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") next(1);
          if (e.key === "ArrowLeft") next(-1);
        }}
      >
        {order
          .map((idx, depth) => {
            const c = CARDS[idx];
            const isTop = depth === 0;
            const x = isTop ? (leaving ? leaving * 520 : dx) : 0;
            const style = {
              transform: isTop
                ? `translateX(${x}px) rotate(${x / 18}deg)`
                : `translateY(${depth * 14}px) scale(${1 - depth * 0.05})`,
              zIndex: 10 - depth,
              transition: dragging && isTop ? "none" : undefined,
              opacity: isTop && leaving ? 0 : 1,
            } as React.CSSProperties;
            return (
              <div
                key={idx}
                className="sig-card"
                style={style}
                aria-hidden={!isTop}
              >
                <Image src={c.src} alt={isTop ? c.alt : ""} width={820} height={1757} sizes="260px" draggable={false} />
                {isTop && (
                  <>
                    <span className="sig-stamp" data-side="right" style={{ opacity: Math.max(0, Math.min(1, dx / 90)) }}>
                      Next
                    </span>
                    {hearts.map((h) => (
                      <span key={h.id} className="sig-heart" style={{ left: h.x, top: h.y }} aria-hidden="true">
                        <svg viewBox="0 0 24 24" width="56" height="56">
                          <path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3.1 4.5 6.8 4.5c2.1 0 3.6 1.2 4.4 2.6.8-1.4 2.3-2.6 4.4-2.6 3.7 0 5.9 3.7 4.4 7.2C19.5 16.4 12 21 12 21z" fill="currentColor" />
                        </svg>
                      </span>
                    ))}
                  </>
                )}
              </div>
            );
          })
          .reverse()}
      </div>
      <div className="sig-swipz-side">
        <h3 className="t-name">In the app</h3>
        <ol className="sig-gestures">
          <li>
            <span><b>Swipe</b> for the next place</span>
          </li>
          <li>
            <span><b>Double-tap</b> to save it</span>
          </li>
          <li>
            <span><b>Swipe up</b> for the menu, hours, and directions</span>
          </li>
        </ol>
      </div>
    </div>
  );
}
