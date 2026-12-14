"use client";

import * as React from "react";
import { composerMode } from "@/components/portfolio/composer-mode";
import { useCompose } from "@/components/portfolio/compose-provider";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function HeaderFrame({ children }: { children: React.ReactNode }) {
  const [reading, setReading] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  React.useEffect(() => {
    let lastY = window.scrollY;
    const on = () => {
      const y = Math.max(0, window.scrollY);
      setScrolled(y > 24);
      if (Math.abs(y - lastY) > 8 || y < 80) {
        setReading(y > 80 && y > lastY);
        lastY = y;
      }
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header className="site-header" data-reading={reading || undefined} data-scrolled={scrolled ? "" : undefined}>
      <div className="wrap">{children}</div>
    </header>
  );
}

function usePageComposer() {
  const path = usePathname();
  const mode = composerMode(path);
  const { focusComposer, current } = useCompose();
  function focus() {
    if (mode === "sample") document.getElementById("sample-message")?.focus();
    else if (mode !== "none") focusComposer();
  }
  return { path, mode, current, focus };
}

export function SkipToComposer() {
  const { mode, focus } = usePageComposer();
  if (mode === "none") return null;
  return <button className="skip skip-ask" type="button" onClick={focus}>Skip to the question field</button>;
}

export function NavCurrent({ items }: { items: { href: string; label: string; className?: string; cta?: boolean }[] }) {
  const { path, mode, focus, current } = usePageComposer();
  const menu = React.useRef<HTMLDivElement>(null);
  const close = () => menu.current?.hidePopover();
  const currentPage = (href: string) => path === href || (href === "/experiments" && path.startsWith("/experiments/")) || (href === "/work" && path.startsWith("/projects/"));
  return (
    <>
      <button className="mobile-nav-trigger" type="button" popoverTarget="mobile-nav">Menu</button>
      <div ref={menu} id="mobile-nav" popover="auto">
        {items.filter((item) => !item.cta).map((item) => (
          <Link key={item.href} href={item.href} aria-current={currentPage(item.href) ? "page" : undefined} onClick={close}>
            {item.label}
          </Link>
        ))}
        {mode !== "none" && (
          <button type="button" onClick={() => {
            close();
            focus();
          }}>
            {mode === "sample" ? "Focus chat" : mode === "canvas" && current ? "Ask a follow-up" : "Ask about my work"}
          </button>
        )}
      </div>
      {items.map((n) => (
        <Link
          key={n.href}
          href={n.href}
          className={[n.className, n.cta ? "nav-cta" : ""].filter(Boolean).join(" ") || undefined}
          aria-current={currentPage(n.href) ? "page" : undefined}
        >
          {n.label}
        </Link>
      ))}
    </>
  );
}
