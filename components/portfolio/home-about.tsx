import Link from "next/link";
import Image from "next/image";
import { Arrow } from "@/components/composition/modules";
import { CONTACT_EMAIL, contactActions, social, X_HANDLE } from "@/content/registry";
import { EmailCopy, Magnetic, Roll } from "@/components/feel/micro";
import { Github, LinkedIn, X as XLogo } from "honestui/logos";
import { ArrowUpRight, CalendarDays } from "honestui/icons";

// Every line here is also on /about; nothing new is claimed.
const FACTS: [string, string][] = [
  ["Based in", "Columbus, Ohio"],
  ["Studying", "CSE at Ohio State, junior"],
  ["Focus", "Interfaces, front end, design systems"],
  ["Client work", "Through Moirel"],
];

export function HomeAbout() {
  return (
    <div className="home-about">
      <figure className="ha-photo">
        <Image
          src="/work/connor/portrait.webp"
          alt="Connor Love, smiling, on stone steps in front of a domed building in Columbus"
          width={840}
          height={1050}
          sizes="(min-width: 900px) 340px, 100vw"
        />
        <figcaption className="ha-place">Columbus, Ohio</figcaption>
      </figure>
      <div className="ha-body">
        <p className="ha-statement">I learned to code by building things, and I still learn that way.</p>
        <p className="ha-text">
          Most of my projects started with something I needed for my own work. I also write about growing up with AI and learning to code alongside it.
        </p>
        <dl className="facts-open">
          {FACTS.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <Link href="/about" className="link ha-more">
          More about me <Arrow />
        </Link>
      </div>
    </div>
  );
}

export function SubstackLogo({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M3 3h18v2.6H3zM3 7.9h18v2.6H3zM3 12.8h18V22l-9-5.1L3 22z" />
    </svg>
  );
}

export const SOCIAL: Record<string, { Logo: (p: { size?: number }) => React.ReactNode; handle: string }> = {
  GitHub: { Logo: Github, handle: "loveconnor" },
  LinkedIn: { Logo: LinkedIn, handle: "in/loveconnor" },
  X: { Logo: XLogo, handle: X_HANDLE },
  Substack: { Logo: SubstackLogo, handle: "loveconnor" },
};

export function HomeContact() {
  const book = contactActions.find((a) => a.id === "schedule")!;
  return (
    <div className="home-contact">
      <h2 className="hc-title">
        Have something in mind? Let’s talk.
      </h2>
      <div className="hc-grid">
        <div className="hc-mail">
          <EmailCopy email={CONTACT_EMAIL} />
          <a className="hc-open" href={`mailto:${CONTACT_EMAIL}`}>
            <Roll>Or open your mail app</Roll> <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </div>
        <div className="hc-side">
          <a className="hc-book" href={book.href} target="_blank" rel="noreferrer">
            <CalendarDays size={20} aria-hidden="true" />
            <span className="hc-book-text">
              <Roll>Book a conversation</Roll>
              <span className="hc-book-detail">{book.detail}</span>
            </span>
            <ArrowUpRight size={16} aria-hidden="true" className="hc-book-go" />
          </a>
          <SocialIcons />
        </div>
      </div>
    </div>
  );
}

export function SocialIcons() {
  return (
    <ul className="social-icons" aria-label="Elsewhere">
      {social.map((x) => {
        const s = SOCIAL[x.label];
        return (
          <li key={x.href}>
            <Magnetic href={x.href} label={x.label} note={s?.handle}>
              {s ? <s.Logo size={20} /> : x.label}
            </Magnetic>
          </li>
        );
      })}
    </ul>
  );
}
