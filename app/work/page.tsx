import type { Metadata } from "next";
import Link from "next/link";
import { Settle } from "@/components/about/feel";
import { WorkSpread } from "@/components/portfolio/work-spread";
import { publishedProjects, SITE_URL } from "@/content/registry";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbs, graph, workList, PERSON_ID, SITE_ID } from "@/lib/seo/schema";

export const metadata: Metadata = {
  title: "Work",
  description: "Every published project by Connor Love: HonestUI, Handwork, Swipz, Clove Colors, Tokenizer, and LoveSans.",
  alternates: { canonical: "/work", types: { "text/markdown": "/work.md" } },
};

export default function WorkPage() {
  const items = publishedProjects;
  const ys = [...new Set(items.map((p) => String(p.year)))].sort();
  const years = ys.length > 1 ? `${ys[0]}–${ys[ys.length - 1]}` : ys[0];
  return (
    <div className="wrap">
      <main id="main" className="canvas solo-page" tabIndex={-1}>
        <JsonLd data={graph({ "@type": "CollectionPage", name: "Work", url: `${SITE_URL}/work`, isPartOf: { "@id": SITE_ID }, about: { "@id": PERSON_ID }, mainEntity: workList }, breadcrumbs([{ name: "Home", path: "/" }, { name: "Work", path: "/work" }]))} />
        <header className="ab2-hero wk-hero">
          <Settle text="Work." />
          <div className="ab2-meta">
            <span>{items.length} projects, {years}</span>
            <span>Design and engineering</span>
            <span>
              Or{" "}
              <Link href="/" className="wk-ask">
                ask on the home page
              </Link>
            </span>
          </div>
        </header>
        <nav className="work-jump" aria-label="Jump to a project">
          {items.map(item => <Link key={item.id} href={`/projects/${item.id}`}>{item.title}</Link>)}
        </nav>
        <WorkSpread items={items} />
      </main>
    </div>
  );
}
