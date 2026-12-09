import Link from "next/link";
import { EssayIndex } from "@/components/writing/essay-index";
import Image from "next/image";
import { Arrow } from "@/components/composition/modules";
import { HomeAbout, HomeContact } from "./home-about";
import { mediaById, publishedProjects } from "@/content/registry";

/** The authored portfolio below the opening: useful before any request. */
export function OpeningWork() {
  return (
    <>
      <section id="work" className="section" aria-labelledby="work-title">
        <div className="section-head">
          <h2 id="work-title" className="t-ui">
            Work
          </h2>
          <Link href="/work" className="link is-muted !min-h-0">
            All projects <Arrow />
          </Link>
        </div>
        <ul className="card-grid">
          {publishedProjects.map((p, i) => {
            const m = mediaById.get(p.coverId)!;
            const video = m.kind === "video";
            const src = video ? m.poster! : m.src;
            const { width: w, height: h } = m;
            return (
              <li key={p.id}>
                <Link href={`/projects/${p.id}`} className="card">
                  <span className="media card-media">
                    <span className="plate" data-project={p.id} data-shape={h > w ? "tall" : undefined}>
                      <Image
                        src={src}
                        alt=""
                        width={w}
                        height={h}
                        sizes="(min-width: 1180px) 520px, (min-width: 640px) 45vw, 100vw"
                        priority={i < 2}
                      />
                    </span>
                  </span>
                  <span className="card-text">
                    <span className="card-title">
                      <span className="t-name card-name">
                        {p.title}
                        <span className="card-arrow" aria-hidden="true">
                          <Arrow />
                        </span>
                      </span>
                      <span className="t-caption muted">{p.year}</span>
                    </span>
                    <span className="t-caption muted">{p.kind}</span>
                    <span className="card-summary">{p.summary}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section id="writing" className="section section-break" aria-labelledby="writing-title">
        <div className="section-head">
          <h2 id="writing-title" className="t-ui">
            Writing
          </h2>
          <Link href="/writing" className="link is-muted !min-h-0">
            All writing <Arrow />
          </Link>
        </div>
        <EssayIndex headingLevel="h3" />
      </section>

      <section id="about" className="section section-break" aria-labelledby="about-title">
        <div className="section-head">
          <h2 id="about-title" className="t-ui">
            About
          </h2>
        </div>
        <HomeAbout />
      </section>

      <section id="contact" className="section" aria-label="Contact">
        <HomeContact />
      </section>
    </>
  );
}
