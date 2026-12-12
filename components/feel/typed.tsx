import type { CSSProperties } from "react";

/**
 * Keystroke times for a line of text, in ms from the first key. The rhythm
 * is uneven on purpose, as a person types: a little jitter per key and a
 * longer beat at each space. Deterministic, so server and client agree.
 */
export function keystrokes(text: string, pace = 58): number[] {
  let t = 0;
  return [...text].map((c, i) => {
    const at = t;
    const jitter = ((i * 53) % 7) * 9 - 24;
    t += c === " " ? pace + 64 : Math.max(10, pace + jitter);
    return at;
  });
}

/** How long typing `text` takes, through the last keystroke. */
export function typingMs(text: string, pace?: number) {
  const k = keystrokes(text, pace);
  return k[k.length - 1] ?? 0;
}

/**
 * Text typed in with a caret, in CSS alone: each character shows at its
 * keystroke and carries the caret until the next one; the last keeps it
 * blinking for a moment. Words stay unbroken so lines wrap as plain text.
 * The visual copy is hidden from assistive technology; the plain text is not.
 */
export function Typed({ text, startMs = 0, pace }: { text: string; startMs?: number; pace?: number }) {
  const times = keystrokes(text, pace);
  const chars = [...text];
  let i = 0;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span className="ty" aria-hidden="true" style={{ "--t0": `${startMs}ms` } as CSSProperties}>
        {text.split(/(\s)/).map((part, w) => {
          if (part === " ") {
            const at = i++;
            return <Ch key={w} c=" " at={times[at]} next={times[at + 1]} />;
          }
          return (
            <span key={w} className="ty-word">
              {[...part].map((c) => {
                const at = i++;
                return <Ch key={at} c={c} at={times[at]} next={times[at + 1]} last={at === chars.length - 1} />;
              })}
            </span>
          );
        })}
      </span>
    </>
  );
}

function Ch({ c, at, next, last }: { c: string; at: number; next?: number; last?: boolean }) {
  return (
    <span
      className="ty-ch"
      data-last={last || undefined}
      style={{ "--d": `${at}ms`, "--w": `${(next ?? at + 60) - at}ms` } as CSSProperties}
    >
      {c}
    </span>
  );
}
