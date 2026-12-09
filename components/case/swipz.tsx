"use client";

import * as React from "react";
import Image from "next/image";

const CARDS = [
  { src: "/work/swipz/phone-01-happy-hour.webp", alt: "Swipz on iPhone: a restaurant card with a happy-hour badge" },
  { src: "/work/swipz/phone-02-details.webp", alt: "Swipz on iPhone: a restaurant’s details with price, distance, directions, hours, and a happy-hour deal" },
  { src: "/work/swipz/phone-03-liked.webp", alt: "Swipz on iPhone: the Liked list of saved restaurants" },
  { src: "/work/swipz/phone-04-dietary.webp", alt: "Swipz on iPhone: food preferences for diet and allergies" },
  { src: "/work/swipz/phone-05-profile.webp", alt: "Swipz on iPhone: a profile with liked and visited restaurants" },
];

/**
 * The Swipz gesture, on its own screens: swipe a card away for the next,
 * double-tap to save. Arrow keys and the buttons do the same.
 */
export function SwipzDeck() {
  const [top, setTop] = React.useState(0);
  const [dx, setDx] = React.useState(0);
  const [leaving, setLeaving] = React.useState<0 | 1 | -1>(0);
  const [hearts, setHearts] = React.useState<{ id: number; x: number; y: number }[]>([]);
  const drag = React.useRef<{ x: number; id: number } | null>(null);
  const lastTap = React.useRef(0);
  const heartId = React.useRef(0);
  const [dragging, setDragging] = React.useState(false);

  const next = (dir: 1 | -1) => {
    if (leaving) return;
    setLeaving(dir);
    setTimeout(() => {
      setTop((t) => (t + 1) % CARDS.length);
      setLeaving(0);
      setDx(0);
    }, 320);
  };

  const like = (x: number, y: number) => {
    const id = ++heartId.current;
    setHearts((h) => [...h, { id, x, y }]);
    setTimeout(() => setHearts((h) => h.filter((k) => k.id !== id)), 900);
  };

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const now = e.timeStamp;
    const r = e.currentTarget.getBoundingClientRect();
    if (now - lastTap.current < 300) like(e.clientX - r.left, e.clientY - r.top);
    lastTap.current = now;
    drag.current = { x: e.clientX, id: e.pointerId };
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (drag.current) setDx(e.clientX - drag.current.x);
  };
  const onUp = () => {
    if (!drag.current) return;
    drag.current = null;
    setDragging(false);
    if (Math.abs(dx) > 90) next(dx > 0 ? 1 : -1);
    else setDx(0);
  };

  const order = CARDS.map((_, i) => (top + i) % CARDS.length).slice(0, 3);
  return (
    <div className="sig-swipz">
      <div
        className="sig-deck"
        tabIndex={0}
        role="group"
        aria-roledescription="card stack"
        aria-label={`Swipz screen ${top + 1} of ${CARDS.length}. Use the arrow keys for the next screen.`}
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
                {...(isTop ? { onPointerDown: onDown, onPointerMove: onMove, onPointerUp: onUp, onPointerCancel: onUp } : {})}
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
        <ol className="sig-gestures">
          <li>
            <b>Swipe</b> for the next place
          </li>
          <li>
            <b>Double-tap</b> to save it
          </li>
          <li>
            <b>Swipe up</b> for the menu, hours, and directions
          </li>
        </ol>
        <div className="flex gap-2">
          <button type="button" className="sig-pill" onClick={() => next(-1)} aria-label="Previous screen">
            ←
          </button>
          <button type="button" className="sig-pill" onClick={() => next(1)} aria-label="Next screen">
            →
          </button>
        </div>
        <p className="t-caption muted">
          Screen {top + 1} of {CARDS.length}. Try dragging the card, or double-tap it.
        </p>
      </div>
    </div>
  );
}
