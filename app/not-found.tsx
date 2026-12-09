import Link from "next/link";
import { Arrow } from "@/components/composition/modules";

export default function NotFound() {
  return (
    <div className="wrap layout">
      <div className="margin" />
      <main id="main" className="canvas" tabIndex={-1}>
        <div className="page-head">
          <h1 className="t-h1">This page isn’t here</h1>
          <p className="lede t-body">The address may have changed. The work is all still one click away.</p>
          <div className="flex flex-wrap gap-x-8 mt-6">
            <Link className="link" href="/work">
              Browse work <Arrow />
            </Link>
            <Link className="link" href="/contact">
              Contact <Arrow />
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
