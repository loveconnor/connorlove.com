import Link from "next/link";
import { Arrow } from "@/components/composition/modules";
import { dropCap } from "@/components/writing/prose";
import { essays, formatDate, issueOf, type Essay } from "@/lib/writing";

const no = (e: Essay) => String(issueOf(e)).padStart(2, "0");

/** A printed first page: the essay's real title and opening lines, on paper. */
function Sheet({ e }: { e: Essay }) {
  return (
    <span className="sheet-stack" aria-hidden="true">
      <span className="sheet-under is-back" />
      <span className="sheet-under is-mid" />
      <span className="sheet">
        <span className="sheet-top">
          <span>No. {no(e)}</span>
          <span>{formatDate(e.date, "short")}</span>
        </span>
        <span className="sheet-title">{e.title}</span>
        <span className={dropCap(e.excerpt) ? "sheet-text drop" : "sheet-text"}>{e.excerpt}</span>
        <span className="sheet-folio">
          <span>Connor Love</span>
          <span>{e.minutes} min</span>
        </span>
      </span>
    </span>
  );
}

/** The latest essay leads; the rest follow as smaller covers. */
export function EssayIndex({ headingLevel = "h2" }: { headingLevel?: "h2" | "h3" }) {
  const [lead, ...rest] = essays;
  const H = headingLevel;
  if (!lead) return null;
  return (
    <div className="essays">
      <Link href={`/writing/${lead.slug}`} className="essay-lead">
        <span className="essay-lead-text">
          <span className="essay-kicker">
            <span>No. {no(lead)}</span>
            <span aria-hidden="true">·</span>
            <time dateTime={lead.date}>{formatDate(lead.date)}</time>
          </span>
          <H className="essay-lead-title">{lead.title}</H>
          <span className="essay-lead-sub">{lead.subtitle}</span>
          <span className="essay-lead-foot">
            <span className="essay-read">
              Read the essay <Arrow />
            </span>
            <span className="essay-time">{lead.minutes} min read</span>
          </span>
        </span>
        <span className="sheet-stage">
          <Sheet e={lead} />
        </span>
      </Link>
      {rest.length > 0 && (
        <ul className="essay-grid">
          {rest.map((e) => (
            <li key={e.slug}>
              <Link href={`/writing/${e.slug}`} className="essay-card">
                <span className="sheet-stage">
                  <Sheet e={e} />
                </span>
                <span className="essay-card-text">
                  <span className="essay-kicker">
                    <span>No. {no(e)}</span>
                    <span aria-hidden="true">·</span>
                    <time dateTime={e.date}>{formatDate(e.date)}</time>
                    <span aria-hidden="true">·</span>
                    <span>{e.minutes} min</span>
                  </span>
                  <H className="essay-card-title">
                    {e.title}
                    <span className="card-arrow" aria-hidden="true">
                      <Arrow />
                    </span>
                  </H>
                  <span className="essay-card-sub">{e.subtitle}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
