"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/* Small interactions shared by the open sections: rolling labels, a copyable
   address, magnetic icons, a hover preview, and the time in Columbus. */

/** A label that rolls up to a second copy of itself when its link is hovered. */
export function Roll({ children }: { children: string }) {
  return (
    <span className="roll" data-text={children}>
      <span>{children}</span>
    </span>
  );
}

export function useColumbusTime() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York",
      hour: "numeric",
      minute: "2-digit",
    });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);
  return time;
}

export function ColumbusTime({ prefix = "" }: { prefix?: string }) {
  const time = useColumbusTime();
  return (
    <span className="cbus-time" suppressHydrationWarning>
      {prefix}
      {time ?? "—"}
    </span>
  );
}

/** The address, set large. Clicking copies it; the letters flip to say so. */
export function EmailCopy({
  email,
  size = "lg",
}: {
  email: string;
  size?: "lg" | "md";
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      location.href = `mailto:${email}`;
      return;
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1800);
  }

  const done = "Copied to clipboard";
  return (
    <button
      type="button"
      className="email-copy"
      data-size={size}
      data-copied={copied ? "" : undefined}
      onClick={copy}
      aria-label={`Copy ${email}`}
    >
      <span className="email-copy-text" aria-hidden="true">
        <span className="email-copy-a">
          {[...email].map((c, i) => (
            <span key={i} style={{ "--i": i } as React.CSSProperties}>
              {c}
            </span>
          ))}
        </span>
        <span className="email-copy-b">
          {[...done].map((c, i) => (
            <span key={i} style={{ "--i": i } as React.CSSProperties}>
              {c === " " ? " " : c}
            </span>
          ))}
        </span>
      </span>
      <span className="email-copy-hint" aria-hidden="true">
        {copied ? "Copied" : "Click to copy"}
      </span>
      <span className="sr-only" aria-live="polite">
        {copied ? "Email address copied" : ""}
      </span>
    </button>
  );
}

/** An icon link that leans toward the pointer and names itself on hover. */
export function Magnetic({
  href,
  label,
  note,
  children,
}: {
  href: string;
  label: string;
  note?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  function move(e: React.PointerEvent) {
    const el = ref.current;
    if (
      !el ||
      e.pointerType !== "mouse" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const r = el.getBoundingClientRect();
    el.style.setProperty(
      "--mx",
      `${((e.clientX - r.left - r.width / 2) * 0.35).toFixed(1)}px`,
    );
    el.style.setProperty(
      "--my",
      `${((e.clientY - r.top - r.height / 2) * 0.35).toFixed(1)}px`,
    );
  }
  function leave() {
    ref.current?.style.setProperty("--mx", "0px");
    ref.current?.style.setProperty("--my", "0px");
  }
  return (
    <a
      ref={ref}
      href={href}
      target="_blank"
      rel="noreferrer"
      className="magnetic"
      aria-label={note ? `${label}, ${note}` : label}
      onPointerMove={move}
      onPointerLeave={leave}
    >
      <span className="magnetic-icon">{children}</span>
      <span className="magnetic-tip" aria-hidden="true">
        {label}
        {note && <span> {note}</span>}
      </span>
    </a>
  );
}

export type PreviewItem = {
  href: string;
  title: string;
  note: string;
  image: string;
  alt: string;
};

/** A list of large names; the hovered one shows its work beside the pointer. */
export function HoverPreview({ items }: { items: PreviewItem[] }) {
  const listRef = useRef<HTMLUListElement>(null);
  const floatRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);

  function move(e: React.PointerEvent) {
    const list = listRef.current;
    const f = floatRef.current;
    if (!list || !f || e.pointerType !== "mouse") return;
    const r = list.getBoundingClientRect();
    f.style.setProperty("--fx", `${e.clientX - r.left}px`);
    f.style.setProperty("--fy", `${e.clientY - r.top}px`);
  }

  return (
    <div
      className="preview"
      data-active={active === null ? undefined : ""}
      onPointerMove={move}
      onPointerLeave={() => setActive(null)}
    >
      <ul ref={listRef} className="preview-list">
        {items.map((it, i) => (
          <li key={it.href} data-on={active === i ? "" : undefined}>
            <Link
              href={it.href}
              className="preview-row"
              onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
            >
              <span className="preview-title">{it.title}</span>
              <span className="preview-note">{it.note}</span>
              <span className="preview-go" aria-hidden="true">
                →
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div ref={floatRef} className="preview-float" aria-hidden="true">
        {items.map((it, i) => (
          <Image
            key={it.href}
            src={it.image}
            alt=""
            width={480}
            height={300}
            sizes="280px"
            data-on={active === i ? "" : undefined}
          />
        ))}
      </div>
    </div>
  );
}
