"use client";

import * as React from "react";
import { useCompose } from "@/components/portfolio/compose-provider";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function HeaderFrame({ children }: { children: React.ReactNode }) {
  const [scrolled, setScrolled] = React.useState(false);
  React.useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header className="site-header" data-scrolled={scrolled ? "" : undefined}>
      <div className="wrap">{children}</div>
    </header>
  );
}

export function NavCurrent({ items }: { items: { href: string; label: string; className?: string; cta?: boolean }[] }) {
  const path = usePathname();
  const { focusComposer, current } = useCompose();
  const menu = React.useRef<HTMLDivElement>(null);
  const close = () => menu.current?.hidePopover();
  const onCanvas = path === "/" || path.startsWith("/s/");
  return (
    <>
      <button className="mobile-nav-trigger" type="button" popoverTarget="mobile-nav">Menu</button>
      <div ref={menu} id="mobile-nav" popover="auto">
        {items.filter((item) => !item.cta).map((item) => (
          <Link key={item.href} href={item.href} aria-current={path === item.href ? "page" : undefined} onClick={close}>
            {item.label}
          </Link>
        ))}
        {path !== "/contact" && (
          <button type="button" onClick={() => {
            close();
            focusComposer();
          }}>
            {onCanvas && current ? "Ask a follow-up" : "Ask about my work"}
          </button>
        )}
      </div>
      {items.map((n) => (
        <Link
          key={n.href}
          href={n.href}
          className={[n.className, n.cta ? "nav-cta" : ""].filter(Boolean).join(" ") || undefined}
          aria-current={path === n.href || (n.href === "/work" && path.startsWith("/projects")) ? "page" : undefined}
        >
          {n.label}
        </Link>
      ))}
    </>
  );
}
