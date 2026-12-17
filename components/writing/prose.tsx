import * as React from "react";
import type { Block } from "@/lib/writing";

// A renderer for the small Markdown subset the essays use: headings,
// paragraphs, lists, block quotes, emphasis, strong, links, and hard line breaks.

function inline(src: string, key = "i"): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  const re = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*| {2}\n/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let n = 0;
  while ((m = re.exec(src))) {
    if (m.index > last) out.push(src.slice(last, m.index));
    const k = `${key}-${n++}`;
    if (m[1]) {
      const external = /^https?:/.test(m[2]);
      out.push(
        <a key={k} href={m[2]} {...(external ? { target: "_blank", rel: "noreferrer" } : {})}>
          {inline(m[1], k)}
        </a>,
      );
    } else if (m[3]) out.push(<strong key={k}>{inline(m[3], k)}</strong>);
    else if (m[4]) out.push(<em key={k}>{inline(m[4], k)}</em>);
    else out.push(<br key={k} />);
    last = re.lastIndex;
  }
  if (last < src.length) out.push(src.slice(last));
  return out;
}

/** A drop cap only when the opening word starts plainly, not with “I’m”. */
export const dropCap = (t: string) => /^[A-Za-z][a-z ]/.test(t);

export function Prose({ blocks }: { blocks: Block[] }) {
  const first = blocks.findIndex((b) => b.kind === "p");
  return (
    <div className="prose">
      {blocks.map((b, i) => {
        if (b.kind === "h")
          return (
            <h2 key={b.id} id={b.id}>
              <a href={`#${b.id}`} className="prose-anchor" aria-hidden="true" tabIndex={-1}>
                #
              </a>
              {inline(b.text)}
            </h2>
          );
        if (b.kind === "list")
          return (
            <ul key={i}>
              {b.items.map((item, j) => (
                <li key={j}>{inline(item)}</li>
              ))}
            </ul>
          );
        if (b.kind === "quote")
          return (
            <blockquote key={i}>
              {b.paras.map((p, j) => (
                <p key={j}>{inline(p)}</p>
              ))}
            </blockquote>
          );
        // A paragraph that is entirely italic reads as an aside, like a sign-off.
        const aside = /^\*[^*][\s\S]*\*$/.test(b.text) && !b.text.slice(1, -1).includes("*");
        return (
          <p
            key={i}
            className={[aside && "prose-aside", i === first && dropCap(b.text) && "drop"].filter(Boolean).join(" ") || undefined}
          >
            {inline(b.text)}
          </p>
        );
      })}
    </div>
  );
}
