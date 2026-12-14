"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUp, Square } from "honestui/icons";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { PROMPT_LIMIT } from "@/lib/composition/limits";
import { QUEUE_LIMIT, statusCopy, useCompose } from "./compose-provider";
import { HowItWorks } from "./dialogs";
import "./composer.css";

const POINTER_QUERY = "(pointer: fine)";
const subscribePointer = (cb: () => void) => {
  const mq = window.matchMedia(POINTER_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const finePointerNow = () => window.matchMedia(POINTER_QUERY).matches;

const EXAMPLES = [
  ["Design", "Show me the design."],
  ["Engineering", "Go into the engineering."],
  ["Quick tour", "Give me a quick introduction."],
] as const;

const MIN_H = 48;
const MAX_H = 140;

/**
 * The only composer. Its presentation changes (inline on the opening, a
 * docked band afterwards) but it is never remounted or moved in the tree,
 * so the draft, focus, selection, and IME state survive every change.
 */
export function Composer({
  docked,
  label,
  placeholder,
  onSend,
}: {
  docked: boolean;
  label?: string;
  placeholder?: string;
  /** Replaces sending in place, for the composer on other pages. */
  onSend?: (prompt: string) => void;
}) {
  const c = useCompose();
  const [draft, setDraft] = React.useState("");
  const [expanded, setExpanded] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const finePointer = React.useSyncExternalStore(subscribePointer, finePointerNow, () => true);
  const area = React.useRef<HTMLTextAreaElement>(null);
  const root = React.useRef<HTMLDivElement>(null);
  const id = React.useId();
  const errId = `${id}-err`;

  const running = c.status === "requesting" || c.status === "assembling";
  const over = draft.length > PROMPT_LIMIT;
  const remaining = PROMPT_LIMIT - draft.length;
  // The input empties on send, so an empty input while running means the
  // request on screen is the one just sent.
  const matches = running && c.submitted !== null && !draft.trim();

  // Grow with the text, between one line and about five.
  React.useLayoutEffect(() => {
    const el = area.current;
    if (!el) return;
    el.style.height = `${MIN_H}px`;
    el.style.height = `${Math.min(MAX_H, Math.max(MIN_H, el.scrollHeight))}px`;
  }, [draft, docked, expanded]);

  // The draft clears the moment it is sent. If that request fails or is
  // stopped, put the text back so it can be retried, unless something new
  // has been typed since.
  const lastSubmitted = React.useRef<string | null>(null);
  React.useEffect(() => {
    if (c.submitted) lastSubmitted.current = c.submitted;
    else if (lastSubmitted.current !== null) {
      const sent = lastSubmitted.current;
      lastSubmitted.current = null;
      if (c.status === "failed" || c.status === "stopped") setDraft((d) => (d.trim() ? d : sent));
    }
  }, [c.submitted, c.status]);

  React.useEffect(() => {
    c.registerComposer({
      focus: (next) => {
        if (next !== undefined) setDraft(next);
        setExpanded(docked);
        requestAnimationFrame(() => {
          const el = area.current;
          if (!el) return;
          el.focus({ preventScroll: docked });
          const end = el.value.length;
          el.setSelectionRange(end, end);
          if (!docked) el.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
        });
      },
    });
  });

  // Docked: reserve space for the band and follow the on-screen keyboard.
  React.useEffect(() => {
    const doc = document.documentElement;
    if (!docked) {
      document.body.removeAttribute("data-docked");
      doc.style.setProperty("--band-h", "0px");
      return;
    }
    document.body.setAttribute("data-docked", "");
    const el = root.current!;
    // Changing the reserved space also resizes the page. Apply that change
    // outside the observer delivery so WebKit can finish measuring the root.
    let frame = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const height = `${el.offsetHeight}px`;
        if (doc.style.getPropertyValue("--band-h") !== height) doc.style.setProperty("--band-h", height);
      });
    });
    ro.observe(el);
    const vv = window.visualViewport;
    const onVV = () => {
      if (!vv) return;
      const kb = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      doc.style.setProperty("--kb", `${Math.round(kb)}px`);
    };
    onVV();
    vv?.addEventListener("resize", onVV);
    vv?.addEventListener("scroll", onVV);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame);
      vv?.removeEventListener("resize", onVV);
      vv?.removeEventListener("scroll", onVV);
      document.body.removeAttribute("data-docked");
      doc.style.setProperty("--band-h", "0px");
      doc.style.setProperty("--kb", "0px");
    };
  }, [docked]);

  // While a page is building, a new follow-up joins the queue.
  const queueing = !onSend && c.busy && !!draft.trim() && !matches;
  const send = () => {
    if (over || !draft.trim()) return;
    if (onSend) onSend(draft);
    else if (c.busy) {
      if (matches) return;
      c.enqueue(draft);
    } else c.submit(draft);
    setDraft("");
    setExpanded(false);
    area.current?.blur();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== "Enter") return;
    // Never send in the middle of an IME composition.
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    const modifier = e.metaKey || e.ctrlKey;
    if (modifier || (finePointer && !e.shiftKey)) {
      e.preventDefault();
      if (matches) return;
      send();
    }
  };

  const [dismissed, setDismissed] = React.useState<typeof c.notice>(null);
  const collapsed = docked && !expanded && !focused && !running && (!c.notice || c.notice === dismissed) && !c.queue.length;
  const close = () => {
    setDismissed(c.notice);
    setExpanded(false);
    area.current?.blur();
    requestAnimationFrame(() => {
      const target = window.matchMedia("(max-width: 639px)").matches
        ? document.querySelector<HTMLButtonElement>(".mobile-nav-trigger")
        : root.current?.querySelector<HTMLButtonElement>(".band-toggle");
      target?.focus({ preventScroll: true });
    });
  };
  // A follow-up only once a view exists; otherwise it is the first question.
  const followUp = docked && c.current !== null && !onSend;
  const fieldLabel = label ?? (followUp ? "Ask a follow-up" : "Ask about my work");

  let statusLine: React.ReactNode;
  if (running) {
    const delayed = c.notice?.kind === "delayed";
    statusLine = (
      <span className="status">
        {delayed ? statusCopy({ kind: "delayed" }) : statusCopy({ kind: "pending" })}
        {delayed && (
          <Link href="/work" className="q-btn">
            Browse work
          </Link>
        )}
      </span>
    );
  } else if (c.notice?.kind === "ready") {
    statusLine = (
      <span className="ready-pill">
        Your view is ready
        <Button size="sm" onClick={c.openPending}>
          Open
        </Button>
      </span>
    );
  } else if (c.notice?.kind === "failed" || c.notice?.kind === "stopped") {
    statusLine = (
      <span className={c.notice.kind === "failed" ? "composer-error" : undefined}>
        {statusCopy(c.notice)}{" "}
        {c.notice.kind === "failed" && !["rate_limited", "unavailable"].includes(c.notice.code) && (
          <button type="button" className="q-btn" onClick={c.retry}>
            Retry
          </button>
        )}
      </span>
    );
  } else {
    statusLine = (
      <span className="ask-links">
        {!docked && (
          <span className="examples" role="group" aria-label="Example requests">
            {EXAMPLES.map(([title, prompt]) => (
              <button type="button" key={prompt} onClick={() => c.submit(prompt)}>{title}</button>
            ))}
          </span>
        )}
        <HowItWorks
          offline={c.offline}
          trigger={
            <button type="button" className="q-btn">
              How AI works
            </button>
          }
        />
      </span>
    );
  }

  return (
    <div
      ref={root}
      className="composer"
      role="form"
      aria-label={fieldLabel}
      onKeyDown={(event) => {
        if (event.key === "Escape" && !event.nativeEvent.isComposing && docked && !collapsed && !running) close();
      }}
      data-composer=""
      data-docked={docked ? "" : undefined}
      data-collapsed={collapsed ? "" : undefined}
      data-queued={docked && !onSend && c.queue.length ? "" : undefined}
    >
      <div className="band">
        <div className="band-inner">
          {docked && (
            <button type="button" className="band-toggle" aria-expanded={!collapsed} aria-label={fieldLabel} onClick={() => c.focusComposer()}>
              <span className="band-toggle-text">{draft ? "Draft" : followUp ? "Follow up" : "Ask"}</span>
              <span className="band-toggle-icon" aria-hidden="true">
                <ArrowUp className="size-4" strokeWidth={2} />
              </span>
            </button>
          )}
          <div className="band-body">
            <label className={docked ? "composer-label sr-only" : "ask-invite"} htmlFor={id}>
              {docked ? fieldLabel : "Choose a topic. AI will rearrange this page."}
            </label>
            {c.contextProject && (
              <span className="chip">
                About {c.contextProject.title}
                <button type="button" onClick={() => c.setContext(null)} aria-label={`Remove ${c.contextProject.title} context`}>
                  <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                    <path d="M2 2l6 6M8 2 2 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </button>
              </span>
            )}
            {docked && !onSend && <QueueTray />}
            <div
              className="composer-box"
              data-invalid={over ? "" : undefined}
              onMouseDown={(e) => {
                // The whole surface is the field: a press on its padding focuses the text.
                if (e.target === e.currentTarget || (e.target as HTMLElement).classList.contains("composer-bar")) {
                  e.preventDefault();
                  area.current?.focus();
                }
              }}
            >
              <Textarea
                ref={area}
                id={id}
                rows={1}
                variant="borderless"
                className="composer-input min-h-12 resize-none !rounded-none !border-0 bg-transparent !px-5 !pt-4 !pb-1.5 !shadow-none !outline-none [font-size:18px] leading-[26px] placeholder:[font-size:18px] placeholder:leading-[26px] max-sm:!px-4 max-sm:!pt-3.5 max-sm:[font-size:16px] max-sm:leading-6 max-sm:placeholder:[font-size:16px]"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={onKeyDown}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                placeholder={
                  placeholder ??
                  (followUp && c.busy
                    ? "Queue a follow-up…"
                    : followUp
                    ? "Ask a follow-up, like “Less text.”"
                    : "Show me Handwork…")
                }
                aria-invalid={over || undefined}
                aria-describedby={over ? errId : undefined}
                enterKeyHint={finePointer ? "send" : "enter"}
                autoComplete="off"
              />
              <div className="composer-bar">
                <div className="composer-actions">
                  {remaining < 200 && !over && (
                    <span className="composer-count" aria-live="polite">
                      {remaining} left
                    </span>
                  )}
                  {docked && !running && !collapsed && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="rounded-full px-3"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={close}
                    >
                      Close
                    </Button>
                  )}
                  {running && !queueing ? (
                    <Button
                      size="icon"
                      className="send size-10 rounded-full"
                      variant={matches ? "default" : "secondary"}
                      onClick={c.stop}
                      aria-label="Stop"
                    >
                      <Square className="size-3 fill-current" aria-hidden="true" />
                    </Button>
                  ) : (
                    <Button
                      size="icon"
                      className="send size-10 rounded-full"
                      data-sound="send"
                      onClick={send}
                      disabled={over || !draft.trim() || (queueing && c.queue.length >= QUEUE_LIMIT)}
                      aria-label={queueing ? "Add to the queue" : "Build my view"}
                    >
                      <ArrowUp className="size-[18px]" strokeWidth={2} aria-hidden="true" />
                    </Button>
                  )}
                </div>
              </div>
              {docked && (
                <div className="composer-status" data-idle={!over && !running && !c.notice ? "" : undefined}>
                  {over ? (
                    <span id={errId} className="composer-error">
                      Up to 1,200 characters. This is {draft.length.toLocaleString()}.
                    </span>
                  ) : statusLine}
                </div>
              )}
            </div>
            {!docked && (
              <div className="composer-below">
                {over ? (
                  <span id={errId} className="composer-error">
                    Up to 1,200 characters. This is {draft.length.toLocaleString()}.
                  </span>
                ) : (
                  statusLine
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * What is building and what waits after it, stacked on top of the composer
 * like a short run list. Shown only once something is queued.
 */
function QueueTray() {
  const c = useCompose();
  const nowPrompt = c.submitted ?? (c.busy ? c.current?.prompt : null);
  if (!c.queue.length) return null;
  return (
    <div className="queue" role="region" aria-label="Queued follow-ups">
      <ol className="queue-list">
        {nowPrompt && (
          <li key={`now-${nowPrompt}`} className="queue-row" data-now="">
            <span className="queue-mark" aria-hidden="true">
              G
            </span>
            <span className="queue-text">{nowPrompt}</span>
            <span className="queue-state">Building</span>
          </li>
        )}
        {c.queue.map((q, i) => (
          <li key={q.id} className="queue-row">
            <span className="queue-mark" aria-hidden="true">
              {i + 1}
            </span>
            <span className="queue-text">{q.prompt}</span>
            <span className="queue-state">{i > 0 ? "Queued" : c.status === "stopped" || c.status === "failed" ? "Paused" : "Next"}</span>
            <span className="queue-actions">
              <button type="button" className="queue-btn" data-sound="off" onClick={() => c.sendNow(q.id)} aria-label={`Run now: ${q.prompt}`} title="Run now">
                <ArrowUp className="size-3.5" strokeWidth={2} aria-hidden="true" />
              </button>
              <button type="button" className="queue-btn" data-sound="off" onClick={() => c.dequeue(q.id)} aria-label={`Remove from queue: ${q.prompt}`} title="Remove">
                <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                  <path d="M2 2l6 6M8 2 2 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
