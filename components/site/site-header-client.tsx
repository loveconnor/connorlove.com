"use client";

import * as React from "react";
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
  return (
    <>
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
