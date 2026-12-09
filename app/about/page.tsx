import type { Metadata } from "next";
import Link from "next/link";
import { TiltPortrait } from "@/components/about/portrait";
import { Workbench } from "@/components/about/workbench";
import { Settle, Story } from "@/components/about/feel";
import { ColumbusTime, EmailCopy } from "@/components/feel/micro";
import { Arrow } from "@/components/composition/modules";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbs, graph, person, SITE_ID } from "@/lib/seo/schema";
import { CONTACT_EMAIL, SITE_URL } from "@/content/registry";
import { STORY } from "@/content/about";

export const metadata: Metadata = {
  title: "About",
  description: "Connor Love is a designer and developer in Columbus, Ohio, and a junior at The Ohio State University studying computer science and engineering.",
  alternates: { canonical: "/about", types: { "text/markdown": "/about.md" } },
};


export default function AboutPage() {
  return (
    <div className="wrap">
      <main id="main" className="canvas about-page" tabIndex={-1}>
        <JsonLd data={graph({ "@type": "ProfilePage", name: "About Connor Love", url: `${SITE_URL}/about`, isPartOf: { "@id": SITE_ID }, mainEntity: person }, breadcrumbs([{ name: "Home", path: "/" }, { name: "About", path: "/about" }]))} />

        <section className="ab2-hero">
          <Settle text="I learned to code by building things, and I still learn that way." />
          <div className="ab2-meta">
            <span>Designer and developer</span>
            <span>CSE at Ohio State, junior</span>
            <span>
              Columbus, Ohio, <ColumbusTime />
            </span>
          </div>
        </section>

        <section className="ab2-story" aria-label="Story">
          <div className="ab2-pin">
            <TiltPortrait />
          </div>
          <Story paragraphs={STORY} />
        </section>

        <section className="ab-bench ab2-bench" aria-labelledby="ab-bench">
          <h2 id="ab-bench" className="ab2-bench-title">
            The workbench. A typeface, a color system, and a component library I built for my own work. Try a piece of each.
          </h2>
          <Workbench />
        </section>

        <section className="ab2-close" aria-labelledby="ab-close">
          <h2 id="ab-close" className="ab2-close-title">
            Have something in mind?
          </h2>
          <div className="ab2-close-row">
            <EmailCopy email={CONTACT_EMAIL} size="md" />
            <div className="ab-actions">
              <Link className="essay-cta" href="/contact">
                Get in touch <Arrow />
              </Link>
              <Link className="essay-cta is-quiet" href="/work">
                See the work
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
