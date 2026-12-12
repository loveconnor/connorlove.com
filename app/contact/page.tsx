import type { Metadata } from "next";
import { SOCIAL } from "@/components/portfolio/home-about";
import { ArrowUpRight } from "honestui/icons";
import { ColumbusTime, Roll } from "@/components/feel/micro";
import { Settle } from "@/components/about/feel";
import { Letter } from "@/components/contact/letter";
import { CONTACT_EMAIL, contactActions, social } from "@/content/registry";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbs, graph, PERSON_ID, SITE_ID } from "@/lib/seo/schema";
import { SITE_URL } from "@/content/registry";

export const metadata: Metadata = {
  title: "Contact",
  description: "Email Connor Love or book a conversation.",
  alternates: { canonical: "/contact", types: { "text/markdown": "/contact.md" } },
};

export default function ContactPage() {
  const schedule = contactActions.find((a) => a.id === "schedule")!;
  return (
    <div className="wrap">
      <main id="main" className="canvas solo-page" tabIndex={-1}>
        <JsonLd data={graph({ "@type": "ContactPage", name: "Contact Connor Love", url: `${SITE_URL}/contact`, isPartOf: { "@id": SITE_ID }, about: { "@id": PERSON_ID } }, breadcrumbs([{ name: "Home", path: "/" }, { name: "Contact", path: "/contact" }]))} />
        <header className="ab2-hero ct-hero">
          <Settle text="Write to me." />
          <div className="ab2-meta">
            <span>Email is best</span>
            <span>Working with people anywhere</span>
            <span>
              Columbus, Ohio, <ColumbusTime />
            </span>
          </div>
        </header>

        <section className="ct-letter" aria-label="Write a note">
          <noscript><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></noscript>
          <Letter email={CONTACT_EMAIL} />
        </section>

        <section className="ct-talk" aria-labelledby="ct-talk">
          <h2 id="ct-talk" className="ct-title">
            Rather talk it through?
          </h2>
          <a className="ct-book" href={schedule.href} target="_blank" rel="noreferrer">
            <Roll>Book a time at cal.com/loveconnor</Roll>
            <ArrowUpRight size={22} aria-hidden="true" />
          </a>
        </section>

        <p className="ct-else">
          Also on{" "}
          {social.map((x, i) => {
            const s = SOCIAL[x.label];
            return (
              <span key={x.href}>
                <a href={x.href} target="_blank" rel="noreferrer" className="ct-soc">
                  <span className="ct-soc-logo" aria-hidden="true">
                    {s ? <s.Logo size={18} /> : null}
                  </span>
                  {x.label}
                </a>
                {i < social.length - 2 ? ", " : i === social.length - 2 ? ", and " : "."}
              </span>
            );
          })}
        </p>
      </main>
    </div>
  );
}
