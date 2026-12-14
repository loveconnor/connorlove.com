import Link from "next/link";
import { ArrowLeft } from "honestui/icons";
import s from "../experiment.module.css";

export default function LoadingExperiment() {
  return (
    <div className="wrap">
      <main id="main" className={`canvas solo-page ${s.page}`} aria-busy="true">
        <div className={s.issue}>
          <Link href="/experiments"><ArrowLeft size={15} /> Experiments</Link>
        </div>
        <div className={s.loading} role="status">Loading experiment…</div>
      </main>
    </div>
  );
}
