import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Download } from "honestui/icons";
import { experiments, issueDate } from "@/content/experiments";
import { studies } from "../studies";
import s from "../experiment.module.css";

export function generateStaticParams() {
  return experiments.map(({ id }) => ({ id }));
}

async function getStudy({ params }: PageProps<"/experiments/[id]">) {
  const { id } = await params;
  return experiments.find(e => e.id === id) ?? notFound();
}

export async function generateMetadata(props: PageProps<"/experiments/[id]">): Promise<Metadata> {
  const { title, question, id } = await getStudy(props);
  const path = `/experiments/${id}`;
  return {
    title: `${title} — Experiment ${id}`,
    description: question,
    alternates: { canonical: path, types: { "text/markdown": path + ".md" } },
  };
}

export default async function ExperimentPage(props: PageProps<"/experiments/[id]">) {
  const { id, title, question, date, notes, instruction } = await getStudy(props);
  const { Demo } = studies[id];
  return (
    <div className="wrap">
      <main id="main" className={`canvas solo-page ${s.page}`} tabIndex={-1}>
        <header>
          <div className={s.issue}>
            <Link href="/experiments"><ArrowLeft size={15} /> Experiments</Link>
            <span>/</span> {id}
            <time dateTime={date}>{issueDate(date)}</time>
          </div>
          <h1>{title}</h1>
          <p className="writing-lede">{question}</p>
        </header>
        <section aria-label={title} className={s.stage}><Demo /></section>
        <div className={s.caption}>
          <p>{instruction}</p>
          {id === "001" && (
            <a href="/experiments/chat-composer.zip" download>
              <Download size={16} aria-hidden="true" /> Download React component
            </a>
          )}
        </div>
        <section className={s.notes}>
          <h2>Design notes</h2>
          <div>
            {notes.map(({ title, body }) => (
              <section key={title}><h3>{title}</h3><p>{body}</p></section>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
