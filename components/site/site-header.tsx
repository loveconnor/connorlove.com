import { Suspense, type CSSProperties } from "react";
import Link from "next/link";
import { Brutus, BrutusRide } from "./brutus";
import { RoleWords } from "./role-words";
import { HeaderFrame, NavCurrent } from "./site-header-client";
import { SoundToggle } from "@/components/feel/sound";
import { ThemeToggle } from "@/components/feel/theme";
import { AgentToggle } from "@/components/feel/agent-view";

export const NAV = [
  { href: "/work", label: "Work" },
  { href: "/experiments", label: "Experiments" },
  { href: "/writing", label: "Writing", className: "nav-about" },
  { href: "/about", label: "About", className: "nav-about" },
  { href: "/contact", label: "Contact", cta: true },
];

function StaticNav() {
  return (
    <>
      {NAV.map((n) => (
        <Link key={n.href} href={n.href} className={[n.className, n.cta ? "nav-cta" : ""].filter(Boolean).join(" ")}>
          {n.label}
        </Link>
      ))}
    </>
  );
}

export function SiteHeader() {
  return (
    <HeaderFrame>
      {/* Brutus's stage: the identity, plus the empty header beside it. */}
      <div className="identity-zone">
      <Link href="/" className="identity">
        <span className="avatars">
          <span className="brutus-spot" />
          {/* While the guide builds a view, it shows as a second person in the file. */}
          <span className="avatar-guide" aria-hidden="true">
            <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
              <path d="M2 1.5 14 8l-5.3 1.1L6 14.5z" stroke="currentColor" strokeLinejoin="round" />
            </svg>
          </span>
        </span>
        <span className="identity-text">
          <span className="sr-only">Connor Love, Home. </span>
          <span className="who" aria-hidden="true">
            {[..."Connor Love"].map((c, i) => (
              <span key={i} className="ch" style={{ "--i": i } as CSSProperties}>
                {c === " " ? "\u00a0" : c}
              </span>
            ))}
          </span>
          <span className="what">
            <span className="what-rest">
              <RoleWords />
            </span>
            <span className="what-build" aria-hidden="true">
              Building your view
            </span>
          </span>
        </span>
      </Link>
      <Brutus />
      {/* Once the name scrolls away, a small Brutus hangs from the theme cord. */}
      <BrutusRide />
      </div>
      <div className="header-end">
        <ThemeToggle />
        <div className="toolbar">
          <a className="icon-btn" href="https://github.com/loveconnor" aria-label="Connor on GitHub" title="GitHub">
            <svg viewBox="0 0 16 16" width="17" height="17" fill="currentColor" aria-hidden="true">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
            </svg>
          </a>
          <AgentToggle />
          <SoundToggle />
        </div>
      <nav aria-label="Main" className="nav">
        {/* The current-page marker reads the URL, so it streams in. */}
        <Suspense fallback={<StaticNav />}>
          <NavCurrent items={NAV} />
        </Suspense>
      </nav>
      </div>
    </HeaderFrame>
  );
}
