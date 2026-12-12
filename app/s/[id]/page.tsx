import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Experience } from "@/components/portfolio/experience";
import { OpeningWork } from "@/components/portfolio/opening-work";
import { Arrow } from "@/components/composition/modules";
import { decodeShare } from "@/lib/composition/share";

export const metadata: Metadata = {
  title: { absolute: "Selected work — Connor Love" },
  description: "A selection of Connor Love’s published work.",
  robots: { index: false, follow: true },
  alternates: { canonical: null },
};

async function Shared({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const view = decodeShare(id);
  if (!view) {
    return (
      <div className="wrap layout">
        <div className="margin" />
        <main id="main" className="canvas">
          <div className="page-head">
            <h1 className="t-h1">This view has changed</h1>
            <p className="lede t-body">
              Some of the work in this shared view is no longer published, so it can’t be shown as it was.
            </p>
            <div className="flex flex-wrap gap-x-8 mt-6">
              <Link className="link" href="/work">
                Browse all work <Arrow />
              </Link>
              <Link className="link" href="/">
                Ask about the work <Arrow />
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }
  return (
    <Experience
      seed={{
        id: `share-${id.slice(0, 24)}`,
        requestId: "shared",
        prompt: "",
        frame: view.frame,
        modules: view.modules,
        plan: view.plan,
        complete: true,
        initialKeys: view.modules.map((m) => m.key),
        scrollY: 0,
        shared: true,
      }}
    >
      <OpeningWork />
    </Experience>
  );
}

export default function SharedPage({ params }: PageProps<"/s/[id]">) {
  return (
    <Suspense fallback={
      <div className="wrap" style={{ minHeight: "60vh" }}>
        <noscript>Enable JavaScript to open this shared view or <a href="/work" className="link">browse all projects</a>.</noscript>
      </div>
    }>
      <Shared params={params} />
    </Suspense>
  );
}
