"use client";

/** Words that settle into place, one after another, when the page opens. */
export function Settle({ text }: { text: string }) {
  return (
    <h1 className="ab2-h1" aria-label={text}>
      {text.split(" ").map((w, i) => [
        <span key={i} className="settle" style={{ "--i": i } as React.CSSProperties} aria-hidden="true">
          {w}
        </span>,
        " ",
      ])}
    </h1>
  );
}

/** The story, as plain paragraphs: nothing here moves with the scroll. */
export function Story({ paragraphs }: { paragraphs: string[] }) {
  return (
    <div className="ab2-scrub">
      {paragraphs.map((p, k) => (
        <p key={k} className="scrub">
          {p}
        </p>
      ))}
    </div>
  );
}
