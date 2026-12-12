"use client";

import { useEffect, useRef, useState } from "react";
import { Arrow } from "@/components/composition/modules";
import { play } from "@/components/feel/sound";

const PROMPTS = [
  "I’m working on…",
  "Here’s a link to what I have so far…",
  "I’d like to start around…",
  "I have a question about…",
];

/**
 * The contact page's letter. Visitors write on the page itself; sending
 * opens their own mail app with the note already in place. Nothing is
 * stored or sent from here.
 */
export function Letter({ email }: { email: string }) {
  const [body, setBody] = useState("");
  const [name, setName] = useState("");
  const [prompt, setPrompt] = useState(0);
  const [copied, setCopied] = useState<"email" | "note" | null>(null);
  const [copyError, setCopyError] = useState(false);
  const area = useRef<HTMLTextAreaElement>(null);

  // While the letter is empty, the suggestion changes every few seconds.
  useEffect(() => {
    if (body) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setPrompt((p) => (p + 1) % PROMPTS.length), 3200);
    return () => clearInterval(id);
  }, [body]);

  const ready = body.trim().length > 0;
  const subject = name.trim() ? `A note from ${name.trim()}` : "Hello";
  const text = `Hi Connor,\n\n${body.trim()}\n\n${name.trim()}`.trim();
  const href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;

  async function copy(kind: "email" | "note") {
    setCopyError(false);
    try {
      await navigator.clipboard.writeText(kind === "email" ? email : text);
      setCopied(kind);
      play("copy");
      setTimeout(() => setCopied(null), 1600);
    } catch {
      setCopyError(true);
    }
  }

  return (
    <form
      className="letter"
      onSubmit={(e) => {
        e.preventDefault();
        if (ready) location.href = href;
      }}
    >
      <button type="button" className="letter-copy" data-sound="off" onClick={() => copy("email")}>
        {email} <span aria-live="polite">{copied === "email" ? "Copied" : "Copy"}</span>
      </button>
      <p className="letter-hi" aria-hidden="true">
        Hi Connor,
      </p>
      <div className="letter-body" onClick={() => area.current?.focus()}>
        <label htmlFor="letter-text" className="sr-only">
          Your note to Connor
        </label>
        <textarea
          ref={area}
          id="letter-text"
          className="letter-text"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={3}
          maxLength={2000}
        />
        {!body && (
          <span key={prompt} className="letter-prompt" aria-hidden="true">
            {PROMPTS[prompt]}
          </span>
        )}
      </div>
      <p className="letter-sign">
        <span aria-hidden="true">—</span>
        <label htmlFor="letter-name" className="sr-only">
          Your name
        </label>
        <input
          id="letter-name"
          className="letter-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          autoComplete="name"
          maxLength={80}
        />
      </p>
      <div className="letter-actions">
        <button type="submit" className="essay-cta letter-send" data-sound="send" aria-disabled={!ready}>
          Send from your mail app <Arrow />
        </button>
        <button type="button" className="link" disabled={!ready} onClick={() => copy("note")} aria-live="polite">
          {copied === "note" ? "Note copied" : "Copy note"}
        </button>
      </div>
      {copyError && <p role="status" className="letter-note">Copy failed. Select the text and copy it manually.</p>}
      <p className="letter-note">Opens your email app with this note ready to send. Nothing is sent from this page.</p>
    </form>
  );
}
