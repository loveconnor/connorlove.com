"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { Check, Copy } from "honestui/icons";
import { ClaudeAI, OpenAI } from "honestui/logos";
import { play } from "@/components/feel/sound";

/*
  Agent view: the page as an agent reads it.

  The robot in the header turns the site into its Markdown source. It is a
  mode, not a dialog: it follows you from page to page until you turn it off,
  and it survives a reload (sessionStorage, applied before paint by
  AGENT_SCRIPT). ?view=agent opens it directly, so the view can be shared.

  The Markdown is the same text an agent gets from /path.md or from the page
  URL with Accept: text/markdown (lib/agent/markdown.ts).
*/

const KEY = "cl:agent";
export const AGENT_SCRIPT = `(function(){try{var q=new URLSearchParams(location.search).get("view");if(q==="agent")sessionStorage.setItem("${KEY}","1");if(sessionStorage.getItem("${KEY}")==="1")document.documentElement.setAttribute("data-agent","")}catch(e){}})()`;

let open = false;
let present = false; // stays true through the exit wipe
let leaving = 0;
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
function setOpen(next: boolean) {
  if (open === next) return;
  open = next;
  try {
    if (next) sessionStorage.setItem(KEY, "1");
    else sessionStorage.removeItem(KEY);
  } catch {}
  document.documentElement.toggleAttribute("data-agent", next);
  clearTimeout(leaving);
  if (next) present = true;
  else
    leaving = window.setTimeout(() => {
      present = false;
      listeners.forEach((l) => l());
    }, 560);
  listeners.forEach((l) => l());
}
const useOpen = () => React.useSyncExternalStore(subscribe, () => open, () => false);
const usePresent = () => React.useSyncExternalStore(subscribe, () => present, () => false);

// ─── The header button ────────────────────────────────────────────────────

export function AgentToggle() {
  const on = useOpen();
  React.useEffect(() => {
    if (document.documentElement.hasAttribute("data-agent")) setOpen(true);
  }, []);
  return (
    <button
      type="button"
      className="icon-btn agent-btn"
      data-on={on ? "" : undefined}
      aria-pressed={on}
      aria-label="Agent view: read this page as an AI agent does"
      title={on ? "Back to the human view (Esc)" : "View as an agent"}
      onClick={() => {
        play(on ? "tab" : "switch");
        setOpen(!on);
      }}
    >
      <span className="agent-icons" aria-hidden="true">
        {/* A robot whose eyes scan while you hover. */}
        <svg className="agent-robot" viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 2.75v2.5" />
          <circle cx="10" cy="2.4" r="0.9" fill="currentColor" stroke="none" />
          <rect x="3.25" y="5.25" width="13.5" height="10.5" rx="3.25" />
          <path d="M1.5 9.5v2.5M18.5 9.5v2.5" />
          <g className="agent-eyes" fill="currentColor" stroke="none">
            <rect x="6.4" y="8.4" width="2.2" height="3" rx="1.1" />
            <rect x="11.4" y="8.4" width="2.2" height="3" rx="1.1" />
          </g>
          <path d="M8 13.4h4" />
        </svg>
        {/* In agent view, the way back: a person. */}
        <svg className="agent-person" viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="10" cy="6.5" r="3.25" />
          <path d="M3.75 17.25c.9-3.1 3.3-4.75 6.25-4.75s5.35 1.65 6.25 4.75" />
        </svg>
      </span>
    </button>
  );
}

// ─── Markdown, shown as source ────────────────────────────────────────────

type Seg = { t: string; c?: string; href?: string };

/** Splits one line of inline Markdown into styled pieces, syntax kept visible. */
function inline(s: string): Seg[] {
  const out: Seg[] = [];
  const re = /(!?)\[([^\]]*)\]\(([^)\s]+)\)|(\*\*)([^*]+)\*\*|(\*)([^*]+)\*|`([^`]+)`/g;
  let i = 0;
  for (let m: RegExpExecArray | null; (m = re.exec(s)); ) {
    if (m.index > i) out.push({ t: s.slice(i, m.index) });
    if (m[3] !== undefined) {
      const img = m[1] === "!";
      out.push({ t: `${m[1]}[`, c: "md-p" }, { t: m[2], c: img ? "md-alt" : "md-link", href: img ? undefined : m[3] }, { t: "](", c: "md-p" }, { t: m[3], c: "md-url" }, { t: ")", c: "md-p" });
    } else if (m[4]) out.push({ t: "**", c: "md-p" }, { t: m[5], c: "md-b" }, { t: "**", c: "md-p" });
    else if (m[6]) out.push({ t: "*", c: "md-p" }, { t: m[7], c: "md-i" }, { t: "*", c: "md-p" });
    else out.push({ t: "`", c: "md-p" }, { t: m[8], c: "md-code" }, { t: "`", c: "md-p" });
    i = m.index + m[0].length;
  }
  if (i < s.length) out.push({ t: s.slice(i) });
  return out;
}

type Line = { kind: string; segs: Seg[] };

function lex(md: string): Line[] {
  const lines = md.replace(/\n$/, "").split("\n");
  let fm = lines[0] === "---" ? 1 : 0; // 1 = inside front matter
  return lines.map((raw, n) => {
    if (fm && n > 0 && raw === "---") {
      fm = 0;
      return { kind: "fm", segs: [{ t: raw, c: "md-p" }] };
    }
    if (fm) {
      if (raw === "---") return { kind: "fm", segs: [{ t: raw, c: "md-p" }] };
      const k = raw.indexOf(":");
      return { kind: "fm", segs: k > 0 ? [{ t: raw.slice(0, k + 1), c: "md-key" }, { t: raw.slice(k + 1), c: "md-val" }] : [{ t: raw }] };
    }
    const h = raw.match(/^(#{1,6} )(.*)$/);
    if (h) return { kind: `h h${h[1].length - 2}`, segs: [{ t: h[1], c: "md-p" }, ...inline(h[2])] };
    if (raw.startsWith(">")) return { kind: "q", segs: [{ t: ">", c: "md-p" }, ...inline(raw.slice(1))] };
    const li = raw.match(/^(\s*)([-*]|\d+\.) (.*)$/);
    if (li) return { kind: "li", segs: [{ t: li[1] }, { t: li[2] + " ", c: "md-p" }, ...inline(li[3])] };
    if (raw.startsWith("|")) return { kind: "tr", segs: raw.split(/(\|)/).map((t) => (t === "|" ? { t, c: "md-p" } : /^\s*-+\s*$/.test(t) ? { t, c: "md-p" } : { t })) };
    return { kind: raw ? "p" : "blank", segs: inline(raw) };
  });
}

const tokens = (s: string) => Math.ceil(s.length / 4);
const kb = (s: string) => `${(new Blob([s]).size / 1024).toFixed(1)} KB`;

// ─── The document map ─────────────────────────────────────────────────────

type Bar = { y: number; h: number; w: number; kind: string; heading?: string };

/**
 * A code editor's minimap of the Markdown, with its headings as an outline.
 * The frame marks what is on screen; click or drag it to move through the
 * document.
 */
function DocMap({ scroller, list, lines, count }: { scroller: React.RefObject<HTMLDivElement | null>; list: React.RefObject<HTMLOListElement | null>; lines: Line[]; count: number }) {
  const [bars, setBars] = React.useState<{ bars: Bar[]; scale: number; top: number; height: number }>({ bars: [], scale: 0, top: 0, height: 0 });
  const [view, setView] = React.useState({ y: 0, h: 0 });
  const map = React.useRef<HTMLDivElement>(null);

  // Measure the lines whenever the document changes size.
  React.useEffect(() => {
    const ol = list.current;
    const sc = scroller.current;
    if (!ol || !sc) return;
    const measure = () => {
      const height = ol.scrollHeight;
      if (!height) return;
      const scale = Math.min(0.14, 340 / height);
      const out: Bar[] = [];
      const items = ol.children;
      for (let i = 0; i < items.length; i++) {
        const li = items[i] as HTMLElement;
        const l = lines[i];
        if (!l) continue;
        const len = l.segs.reduce((a, x) => a + x.t.length, 0);
        if (!len) continue;
        const kind = l.kind.startsWith("h ") ? "h" : l.kind;
        const heading = kind === "h" ? l.segs.filter((x) => x.c !== "md-p").map((x) => x.t).join("").trim() : undefined;
        out.push({ y: li.offsetTop * scale, h: Math.max(1.5, li.offsetHeight * scale * 0.62), w: Math.min(1, len / 80), kind, heading });
      }
      setBars({ bars: out, scale, top: ol.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop, height: height * scale });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(ol);
    return () => ro.disconnect();
  }, [list, scroller, lines, count]);

  // Track the visible part of the document.
  React.useEffect(() => {
    const sc = scroller.current;
    if (!sc || !bars.scale) return;
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = Math.max(0, sc.scrollTop - bars.top);
        const h = Math.min(sc.clientHeight, sc.clientHeight - Math.max(0, bars.top - sc.scrollTop));
        setView({ y: y * bars.scale, h: Math.max(12, h * bars.scale) });
      });
    };
    on();
    sc.addEventListener("scroll", on, { passive: true });
    return () => {
      sc.removeEventListener("scroll", on);
      cancelAnimationFrame(raf);
    };
  }, [scroller, bars]);

  const seek = (clientY: number, smooth: boolean) => {
    const sc = scroller.current;
    const m = map.current;
    if (!sc || !m || !bars.scale) return;
    const y = clientY - m.getBoundingClientRect().top;
    sc.scrollTo({ top: bars.top + y / bars.scale - sc.clientHeight / 2, behavior: smooth ? "smooth" : "instant" });
  };

  // Headings, thinned so their labels never collide.
  const outline: Bar[] = [];
  for (const b of bars.bars) if (b.heading && (!outline.length || b.y - outline[outline.length - 1].y >= 18)) outline.push(b);
  const active = [...outline].reverse().find((b) => b.y <= view.y + view.h * 0.35) ?? outline[0];

  return (
    <div className="av-map" style={{ height: Math.max(bars.height, 120) }}>
      <div
        ref={map}
        className="av-map-bars"
        aria-hidden="true"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          seek(e.clientY, true);
        }}
        onPointerMove={(e) => e.buttons === 1 && seek(e.clientY, false)}
      >
        {bars.bars.map((b, i) => (
          <i key={i} className={`k-${b.kind.split(" ")[0]}`} style={{ top: b.y, height: b.h, width: `${b.w * 100}%` }} />
        ))}
        <span className="av-map-view" style={{ transform: `translateY(${view.y}px)`, height: view.h }} />
      </div>
      <nav className="av-map-outline" aria-label="Headings">
        {outline.map((b) => (
          <button
            key={b.y}
            type="button"
            style={{ top: b.y }}
            aria-current={b === active ? "location" : undefined}
            onClick={() => scroller.current?.scrollTo({ top: bars.top + b.y / bars.scale - 24, behavior: "smooth" })}
          >
            {b.heading}
          </button>
        ))}
      </nav>
    </div>
  );
}

// ─── The view ─────────────────────────────────────────────────────────────

const cache = new Map<string, Promise<{ status: number; text: string; ms: number }>>();
function load(path: string) {
  let p = cache.get(path);
  if (!p) {
    const t0 = performance.now();
    p = fetch(`/md${path === "/" ? "" : path}`, { headers: { accept: "text/markdown" } }).then(async (r) => ({
      status: r.status,
      text: await r.text(),
      ms: Math.round(performance.now() - t0),
    }));
    p.catch(() => cache.delete(path));
    cache.set(path, p);
  }
  return p;
}

type State = { path: string; status: number; text: string; ms: number } | { path: string; status: 0; text: ""; ms: 0 };

export function AgentView() {
  const on = useOpen();
  const path = usePathname();
  const router = useRouter();
  const mounted = usePresent();
  const [fetched, setDoc] = React.useState<State | null>(null);
  const [stream, setStream] = React.useState({ text: "", n: 0 }); // characters streamed so far
  const [copied, setCopied] = React.useState<string | null>(null);
  const scroller = React.useRef<HTMLDivElement>(null);
  const list = React.useRef<HTMLOListElement>(null);
  // A response for another page counts as still waiting.
  const doc = fetched?.path === path ? fetched : null;

  // Fetch the Markdown for the current page.
  React.useEffect(() => {
    if (!on) return;
    let live = true;
    load(path)
      .then((r) => live && setDoc({ path, ...r }))
      .catch(() => live && setDoc({ path, status: 503, text: "", ms: 0 }));
    return () => {
      live = false;
    };
  }, [on, path]);

  // Stream it in, like a response arriving: fast, and finished in under a
  // second however long the page is.
  const text = doc?.status === 200 ? doc.text : "";
  React.useEffect(() => {
    if (!text) return;
    scroller.current?.scrollTo({ top: 0 });
    const instant = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const t0 = performance.now();
    const total = Math.min(900, 260 + text.length / 8);
    const tick = (t: number) => {
      const k = instant ? 1 : Math.min(1, (t - t0) / total);
      setStream({ text, n: Math.round(text.length * (1 - (1 - k) ** 2)) });
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text]);

  // Esc returns to the human view; the page underneath does not scroll.
  React.useEffect(() => {
    if (!on) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.querySelector("dialog[open], [role='dialog']")) {
        play("tab");
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [on]);

  const lines = React.useMemo(() => lex(text), [text]);
  const shown = stream.text === text ? stream.n : 0;

  if (!mounted) return null;

  const url = `https://www.connorlove.com${path === "/" ? "" : path}`;
  const mdUrl = `${path === "/" ? "/index" : path}.md`;
  const prompt = `Read https://www.connorlove.com${mdUrl} and summarize it: what Connor Love built, what his role was, and what stands out.`;
  const curlCmd = `curl ${url} -H "Accept: text/markdown"`;
  const copy = async (what: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      play("copy");
      setCopied(what);
      setTimeout(() => setCopied((c) => (c === what ? null : c)), 1400);
    } catch {}
  };

  // Lines revealed so far, with the partial line cut at the stream head.
  let left = shown;
  const visible: (Line & { cut?: number })[] = [];
  for (const l of lines) {
    const len = l.segs.reduce((a, s) => a + s.t.length, 0) + 1;
    if (left <= 0) break;
    visible.push(left >= len ? l : { ...l, cut: left });
    left -= len;
  }
  const streaming = !!text && shown < text.length;
  const loading = !doc || doc.status === 0;
  const failed = !!doc && doc.status !== 0 && doc.status !== 200;

  const onLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!href.startsWith("/")) return;
    e.preventDefault();
    if (href === "/llms.txt") return void window.open(href, "_blank");
    const to = href.replace(/\.md$/, "").replace(/^\/index$/, "/") || "/";
    play("page");
    router.push(to);
  };

  return (
    <div className="agent-view" data-state={on ? "open" : "closed"} role="region" aria-label="Agent view: this page as Markdown" data-lenis-prevent>
      <div className="av-scan" aria-hidden="true" />
      <div className="av-scroll" ref={scroller} data-lenis-prevent>
        <div className="av-shell">
          <header className="av-request">
            <p className="av-req-line">
              <span className="av-method">GET</span> <span className="av-path">{path}</span>
              <span className="av-h"> Accept: text/markdown</span>
            </p>
            <p className="av-res-line" aria-live="polite">
              {loading ? (
                <span className="av-pending">waiting for response</span>
              ) : failed ? (
                <span className="av-status is-bad">{doc.status} · no Markdown for this page</span>
              ) : (
                <>
                  <span className="av-status">{doc.status} OK</span>
                  <span>text/markdown</span>
                  <span>
                    <b>{tokens(text).toLocaleString("en-US")}</b> tokens
                  </span>
                  <span>{kb(text)}</span>
                  <span>{doc.ms} ms</span>
                </>
              )}
            </p>
            <span
              className="av-progress"
              aria-hidden="true"
              data-done={!loading && !streaming ? "" : undefined}
              style={{ "--p": loading ? 0.12 : text ? shown / text.length : 1 } as React.CSSProperties}
            />
          </header>

          <div className="av-body">
            <article className="av-doc" aria-busy={streaming || loading}>
              {failed ? (
                <div className="av-empty">
                  <p className="av-empty-code"># 404</p>
                  <p>
                    This page has no Markdown twin. An agent would start at{" "}
                    <a href="/index.md" onClick={(e) => onLink(e, "/index.md")}>
                      /index.md
                    </a>{" "}
                    or{" "}
                    <a href="/llms.txt" target="_blank">
                      /llms.txt
                    </a>
                    .
                  </p>
                </div>
              ) : (
                <ol className="av-lines" ref={list}>
                  {visible.map((l, n) => {
                    let budget = l.cut ?? Infinity;
                    return (
                      <li key={n} className={`av-line ml-${l.kind.split(" ").join(" ml-")}`}>
                        <span className="av-ln" aria-hidden="true">
                          {n + 1}
                        </span>
                        <span className="av-txt">
                          {l.segs.map((s, k) => {
                            if (budget <= 0) return null;
                            const t = s.t.slice(0, budget);
                            budget -= s.t.length;
                            return s.href ? (
                              <a key={k} className={s.c} href={s.href} onClick={(e) => onLink(e, s.href!)} target={s.href.startsWith("/") ? undefined : "_blank"} rel="noreferrer">
                                {t}
                              </a>
                            ) : (
                              <span key={k} className={s.c}>
                                {t}
                              </span>
                            );
                          })}
                          {l.cut !== undefined && <span className="av-caret" aria-hidden="true" />}
                        </span>
                      </li>
                    );
                  })}
                  {loading && (
                    <li className="av-line">
                      <span className="av-ln">1</span>
                      <span className="av-txt">
                        <span className="av-caret" />
                      </span>
                    </li>
                  )}
                </ol>
              )}
            </article>

            <aside className="av-rail" aria-label="Agent tools">
              <DocMap scroller={scroller} list={list} lines={lines} count={visible.length} />

              <div className="av-hand">
                <button type="button" className="av-copy" data-sound="off" data-done={copied === "md" ? "" : undefined} disabled={!text} onClick={() => copy("md", text)}>
                  <span className="av-copy-icon" aria-hidden="true">
                    <Copy size={16} />
                    <Check size={16} />
                  </span>
                  <span className="av-copy-label">
                    <span>Copy Markdown</span>
                    <span>Copied</span>
                  </span>
                  <span className="av-copy-n">{tokens(text).toLocaleString("en-US")} tokens</span>
                </button>
                <div className="av-ask">
                  <a className="is-claude" href={`https://claude.ai/new?q=${encodeURIComponent(prompt)}`} target="_blank" rel="noreferrer">
                    <span className="av-logo is-claude" aria-hidden="true">
                      <ClaudeAI size={16} />
                    </span>
                    Ask Claude
                  </a>
                  <a className="is-openai" href={`https://chatgpt.com/?q=${encodeURIComponent(prompt)}`} target="_blank" rel="noreferrer">
                    <span className="av-logo is-openai" aria-hidden="true">
                      <OpenAI size={16} />
                    </span>
                    Ask ChatGPT
                  </a>
                </div>
              </div>

              {/* The same page from a terminal. Click anywhere on it to copy. */}
              <div className="av-term" data-done={copied === "curl" ? "" : undefined} onClick={() => copy("curl", curlCmd)}>
                <code>
                  <span className="av-term-l">
                    <span className="t-prompt">{"$ "}</span>
                    <span className="t-cmd">curl</span>
                    <span className="t-dim">{" \\"}</span>
                  </span>
                  <span className="av-term-l is-indent">
                    <span className="t-url">{url.replace("https://www.", "")}</span>
                    <span className="t-dim">{" \\"}</span>
                  </span>
                  <span className="av-term-l is-indent">
                    <span className="t-flag">{"-H "}</span>
                    <span className="t-str">&quot;Accept: text/markdown&quot;</span>
                  </span>
                </code>
                <button
                  type="button"
                  className="av-term-copy"
                  data-sound="off"
                  aria-label={copied === "curl" ? "Copied" : "Copy the curl command"}
                  onClick={(e) => {
                    e.stopPropagation();
                    copy("curl", curlCmd);
                  }}
                >
                  <span className="av-curl-icon" aria-hidden="true">
                    <Copy size={13} />
                    <Check size={13} />
                  </span>
                  <span className="av-copy-label" aria-hidden="true">
                    <span>Copy</span>
                    <span>Copied</span>
                  </span>
                </button>
              </div>

              <p className="av-foot">
                <a href={mdUrl} target="_blank" rel="noreferrer" title={mdUrl}>
                  raw.md
                </a>
                <a href="/llms.txt" target="_blank" rel="noreferrer">
                  llms.txt
                </a>
                <button type="button" onClick={() => (play("tab"), setOpen(false))}>
                  <kbd>esc</kbd> close
                </button>
              </p>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
