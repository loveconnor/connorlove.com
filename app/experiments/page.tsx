import type { Metadata } from "next";
import Link from "next/link";
import { Arrow } from "@/components/composition/modules";
import { experiments, issueDate, series } from "@/content/experiments";
import { studies } from "./studies";
import s from "./experiment.module.css";

export const metadata: Metadata = {
  title: "Experiments",
  description: series,
  alternates: { canonical: "/experiments", types: { "text/markdown": "/experiments.md" } },
};

export default function ExperimentsPage() {
  return (
    <div className="wrap">
      <main id="main" className="canvas solo-page" tabIndex={-1}>
        <header className="writing-mast">
          <h1 className="writing-h1">Experiments</h1>
          <p className="writing-lede">{series}</p>
        </header>
        <ol>
          {experiments.map(({ id, date, title, question }) => {
            const { Cover } = studies[id];
            return (
              <li key={id}>
                <Link prefetch className={s.entry} href={`/experiments/${id}`}>
                  <div className={s.cover} aria-hidden="true"><Cover /></div>
                  <div className={s.summary}>
                    <p className={s.issue}>No. {id} <span>·</span> <time dateTime={date}>{issueDate(date)}</time></p>
                    <h2>{title}</h2>
                    <p>{question}</p>
                    <span className={s.open}>Try experiment <Arrow /></span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ol>
      </main>
    </div>
  );
}
