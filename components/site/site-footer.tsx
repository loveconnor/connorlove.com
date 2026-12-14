import Link from "next/link";
import { CONTACT_EMAIL, contactActions, social } from "@/content/registry";
import { FooterGlobe } from "@/components/feel/footer-globe";
import { Roll } from "@/components/feel/micro";
import { BackToTop } from "@/components/site/back-to-top";
import { FooterMark } from "@/components/site/footer-mark";
import { SOCIAL } from "@/components/portfolio/home-about";

const PAGES = [
  { href: "/work", label: "Work" },
  { href: "/experiments", label: "Experiments" },
  { href: "/writing", label: "Writing" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const NAME = "Connor Love";

export function SiteFooter() {
  const schedule = contactActions.find((a) => a.id === "schedule")!;
  return (
    <footer className="site-footer">
      <FooterGlobe />
      <div className="wrap ft">
        <div className="ft-cols">
          <nav aria-labelledby="ft-pages">
            <h2 id="ft-pages">Pages</h2>
            <ul>
              {PAGES.map((p) => (
                <li key={p.href}>
                  <Link href={p.href} className="ft-link">
                    <Roll>{p.label}</Roll>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <h2>Elsewhere</h2>
            <ul>
              {social.map((s) => (
                <li key={s.href}>
                  <a href={s.href} target="_blank" rel="noreferrer" className="ft-link">
                    <Roll>{s.label}</Roll>
                    <span className="ft-handle">{SOCIAL[s.label]?.handle}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Contact</h2>
            <ul>
              <li>
                <a href={`mailto:${CONTACT_EMAIL}`} className="ft-link">
                  <Roll>{CONTACT_EMAIL}</Roll>
                </a>
              </li>
              <li>
                <a href={schedule.href} target="_blank" rel="noreferrer" className="ft-link">
                  <Roll>{schedule.label}</Roll>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <FooterMark name={NAME} />

        <div className="ft-base">
          <p>Connor Love, 2026</p>
          <p className="ft-colophon">Set in Ternive by Connor Love. Controls by HonestUI.</p>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}
