"use client";

import { useBuild } from "@/components/composition/build";
import { jumpTo } from "@/components/feel/smooth-scroll";
import * as React from "react";
import { flushSync } from "react-dom";
import type { Plan } from "@/lib/composition/schema";
import type { ComposeErrorCode, ComposeEvent, ResolvedFrame, ResolvedModule } from "@/lib/composition/types";
import { runTransition, type TransitionKind } from "./transitions";

// The revision controller. One owner for the composer draft, the active
// request, the view on screen, and the earlier views. It lives in the root
// layout, so a trip to a project page and back keeps everything.

export type Revision = {
  id: string;
  requestId: string;
  /** Local label: the visitor's own words. Never sent anywhere but /api/compose. */
  prompt: string;
  frame: ResolvedFrame;
  modules: ResolvedModule[];
  plan: Plan | null;
  complete: boolean;
  /** Keys present when the view was first shown; later ones animate in. */
  initialKeys: string[];
  scrollY: number;
  shared?: boolean;
  /** A newly composed view: it is built on screen once, layer by layer. */
  fresh?: boolean;
};

export type Status = "idle" | "requesting" | "assembling" | "complete" | "stopped" | "failed";

export type Notice =
  | { kind: "delayed" }
  | { kind: "ready" }
  | { kind: "stopped" }
  | { kind: "failed"; code: ComposeErrorCode; partial: boolean }
  | null;

type Active = {
  requestId: string;
  revisionId: string | null;
  prompt: string;
  frame: ResolvedFrame | null;
  modules: ResolvedModule[];
  /** Whether this request may assemble on screen as it streams. */
  incremental: boolean;
  /** Shown on screen already (incremental first assembly). */
  live: boolean;
  scrollAtSubmit: number;
  /** When the request was sent; the thinking frame holds for a minimum. */
  startedAt: number;
  /** Going live waits for the thinking frame's minimum. */
  liveTimer?: ReturnType<typeof setTimeout>;
};

type Ctx = {
  status: Status;
  notice: Notice;
  current: Revision | null;
  revisions: Revision[];
  pending: Revision | null;
  submitted: string | null;
  offline: boolean;
  contextProject: { id: string; title: string } | null;
  compare: { id: string; title: string }[];
  compareOverflow: { id: string; title: string } | null;
  submit: (prompt: string) => void;
  /** A request is in flight and none of its page is on screen yet. */
  thinking: boolean;
  /** Busy: a view is being requested or still being built on screen. */
  busy: boolean;
  /** Follow-ups sent while busy, run in order once the page is done. */
  queue: Queued[];
  enqueue: (prompt: string) => void;
  dequeue: (id: string) => void;
  sendNow: (id: string) => void;
  stop: () => void;
  retry: () => void;
  openPending: () => void;
  restore: (id: string) => void;
  reset: () => void;
  setContext: (p: { id: string; title: string } | null) => void;
  toggleCompare: (p: { id: string; title: string }) => void;
  replaceCompare: (removeId: string) => void;
  clearCompare: () => void;
  dismissCompareOverflow: () => void;
  focusComposer: (draft?: string) => void;
  registerComposer: (api: ComposerApi) => void;
  seed: (rev: Revision) => void;
  announce: (message: string) => void;
};

export type Queued = { id: string; prompt: string };
/** At most this many follow-ups wait at once. */
export const QUEUE_LIMIT = 4;
/** A finished page is left in view this long before the next one starts. */
const QUEUE_GAP_MS = 900;

export type ComposerApi = { focus: (draft?: string) => void };

const ComposeContext = React.createContext<Ctx | null>(null);

export function useCompose() {
  const ctx = React.useContext(ComposeContext);
  if (!ctx) throw new Error("useCompose outside ComposeProvider");
  return ctx;
}

const MAX_REVISIONS = 10;
const DELAY_NOTICE_MS = 8000;
/** The thinking frame stays at least this long before a first view builds. */
const MIN_THINK_MS = 550;

const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID().replaceAll("-", "")
    : Math.random().toString(36).slice(2) + Date.now().toString(36);

export function ComposeProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = React.useState<Status>("idle");
  const [notice, setNotice] = React.useState<Notice>(null);
  const [current, setCurrent] = React.useState<Revision | null>(null);
  const [revisions, setRevisions] = React.useState<Revision[]>([]);
  const [pending, setPending] = React.useState<Revision | null>(null);
  const [submitted, setSubmitted] = React.useState<string | null>(null);
  const [offline, setOffline] = React.useState(false);
  const [contextProject, setContextProject] = React.useState<Ctx["contextProject"]>(null);
  const [compare, setCompare] = React.useState<Ctx["compare"]>([]);
  const [compareOverflow, setCompareOverflow] = React.useState<Ctx["compareOverflow"]>(null);
  const [message, setMessage] = React.useState("");

  const active = React.useRef<Active | null>(null);
  const abort = React.useRef<AbortController | null>(null);
  const delayTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const currentRef = React.useRef<Revision | null>(null);
  const revisionsRef = React.useRef<Revision[]>([]);
  const composer = React.useRef<ComposerApi | null>(null);
  const lastPrompt = React.useRef<string | null>(null);
  /** A finished first view waiting out the thinking frame's minimum. */
  const lastHeld = React.useRef<string | null>(null);
  const [queue, setQueue] = React.useState<Queued[]>([]);
  const [inflight, setInflight] = React.useState<string | null>(null);
  currentRef.current = current;
  revisionsRef.current = revisions;

  const announce = React.useCallback((m: string) => {
    // Clear first so repeating the same message is announced again.
    setMessage("");
    requestAnimationFrame(() => setMessage(m));
  }, []);

  const clearDelay = () => {
    if (delayTimer.current) clearTimeout(delayTimer.current);
    delayTimer.current = null;
  };

  const remember = React.useCallback((rev: Revision) => {
    setRevisions((list) => {
      const without = list.filter((r) => r.id !== rev.id);
      return [rev, ...without].slice(0, MAX_REVISIONS);
    });
  }, []);

  /** Puts a revision on screen, with the continuity transition when useful. */
  const show = React.useCallback((rev: Revision, kind: TransitionKind, heldId?: string) => {
    const prev = currentRef.current;
    if (prev) prev.scrollY = window.scrollY;
    runTransition(kind, prev, rev, () => {
      // Keep the drawing on screen until the same paint that reveals the
      // answer. A stop or a newer submission can still cancel this handoff.
      if (heldId && lastHeld.current !== heldId) return;
      flushSync(() => {
        if (heldId) {
          lastHeld.current = null;
          setStatus("complete");
          setSubmitted(null);
          setNotice(null);
        }
        setCurrent(rev);
        setPending(null);
      });
    });
  }, []);

  const finishActive = React.useCallback(() => {
    if (active.current?.liveTimer) clearTimeout(active.current.liveTimer);
    if (delayTimer.current) clearTimeout(delayTimer.current);
    delayTimer.current = null;
    abort.current = null;
    active.current = null;
  }, []);

  const handleEvent = React.useCallback(
    (ev: ComposeEvent) => {
      const a = active.current;
      // Late events from a superseded or stopped request are ignored.
      if (!a || ev.requestId !== a.requestId) return;
      if (ev.t === "start") {
        a.revisionId = ev.revisionId;
        setOffline(ev.mode === "offline");
        return;
      }
      // Network and HTTP errors can arrive before the stream assigns an ID.
      const beforeStart = ev.t === "error" && a.revisionId === null && ev.revisionId === "";
      if (!beforeStart && ev.revisionId !== a.revisionId) return;

      if (ev.t === "frame") {
        a.frame = ev.frame;
        return;
      }
      if (ev.t === "module") {
        if (!a.frame) return;
        a.modules = [...a.modules, ev.module];
        clearDelay();
        setNotice((n) => (n?.kind === "delayed" ? null : n));
        setStatus("assembling");
        if (!a.incremental) return;
        if (!a.live) {
          // The thinking stage has already replaced the page, so there is
          // nothing to pull out from under the visitor: assemble as it streams.
          if (a.liveTimer) return;
          const goLive = () => {
            a.liveTimer = undefined;
            if (active.current !== a || !a.frame) return;
            a.live = true;
            const rev: Revision = {
              id: a.revisionId!,
              requestId: a.requestId,
              prompt: a.prompt,
              frame: a.frame,
              modules: a.modules,
              plan: null,
              complete: false,
              initialKeys: a.modules.map((m) => m.key),
              scrollY: 0,
              fresh: true,
            };
            // Commit the first streamed snapshot before more events arrive.
            // A deferred view transition could overwrite later modules.
            flushSync(() => setCurrent(rev));
          };
          const wait = a.startedAt + MIN_THINK_MS - performance.now();
          if (wait > 0) a.liveTimer = setTimeout(goLive, wait);
          else goLive();
          return;
        }
        setCurrent((cur) => (cur && cur.id === a.revisionId ? { ...cur, modules: a.modules } : cur));
        return;
      }
      if (ev.t === "complete") {
        if (a.liveTimer) {
          clearTimeout(a.liveTimer);
          a.liveTimer = undefined;
        }
        const rev: Revision = {
          id: a.revisionId!,
          requestId: a.requestId,
          prompt: a.prompt,
          frame: a.frame!,
          modules: a.modules,
          plan: ev.plan,
          complete: true,
          initialKeys: a.live ? (currentRef.current?.initialKeys ?? []) : a.modules.map((m) => m.key),
          scrollY: 0,
          // Still building if it streamed live; otherwise it builds when shown.
          fresh: a.live ? (currentRef.current?.fresh ?? false) : true,
        };
        const wasLive = a.live;
        // Every answer, however fast, is drawn first and then built.
        const hold = wasLive ? 0 : Math.max(0, a.startedAt + MIN_THINK_MS - performance.now());
        const requestId = a.requestId;
        finishActive();
        remember(rev);
        if (wasLive) {
          setStatus("complete");
          setSubmitted(null);
          setCurrent(rev);
          setNotice(null);
          return;
        }
        // The page the visitor asked for always arrives. The thinking stage
        // already replaced the old view, so scrolling is no reason to wait;
        // only an open dialog is, and then it appears as the dialog closes.
        // Status stays busy until then, so the queue cannot skip past it.
        lastHeld.current = requestId;
        const deliver = () => {
          if (lastHeld.current !== requestId || active.current) return;
          if (document.querySelector("[role=dialog]")) {
            setTimeout(deliver, 400);
            return;
          }
          show(rev, "assemble", requestId);
        };
        setTimeout(deliver, hold);
        return;
      }
      if (ev.t === "error") {
        const partialShown = a.live && a.modules.length > 0;
        if (partialShown) {
          const rev: Revision = {
            ...(currentRef.current as Revision),
            modules: a.modules,
            complete: false,
          };
          setCurrent(rev);
          remember(rev);
        }
        finishActive();
        setStatus("failed");
        setSubmitted(null);
        setNotice({ kind: "failed", code: ev.code, partial: partialShown });
        announce(statusCopy({ kind: "failed", code: ev.code, partial: partialShown }));
      }
    },
    [announce, remember, show, finishActive],
  );

  const submit = React.useCallback(
    (raw: string) => {
      const prompt = raw.trim();
      if (!prompt) return;
      // A new request supersedes the old one first.
      abort.current?.abort();
      clearDelay();

      const requestId = newId();
      const prev = currentRef.current;
      // The docked composer can submit from anywhere on the page.
      if (prev) prev.scrollY = window.scrollY;
      jumpTo(0);
      const a: Active = {
        requestId,
        revisionId: null,
        prompt,
        frame: null,
        modules: [],
        // The first composition can assemble as it streams. Refinements of
        // a view the visitor is reading wait for the complete plan.
        incremental: !prev,
        live: false,
        scrollAtSubmit: prev ? 0 : window.scrollY,
        startedAt: performance.now(),
      };
      lastHeld.current = null;
      setInflight(requestId);
      active.current = a;
      lastPrompt.current = prompt;
      const controller = new AbortController();
      abort.current = controller;
      setStatus("requesting");
      setNotice(null);
      setPending(null);
      setSubmitted(prompt);
      announce("Composing your view");
      delayTimer.current = setTimeout(() => {
        if (active.current?.requestId === requestId && active.current.modules.length === 0) {
          setNotice({ kind: "delayed" });
          announce(statusCopy({ kind: "delayed" }));
        }
      }, DELAY_NOTICE_MS);

      const recent = revisionsRef.current
        .slice(0, 3)
        .map((r) => r.prompt)
        .filter((p) => !!p)
        .reverse();
      const body = JSON.stringify({
        requestId,
        prompt,
        contextProjectId: contextProject?.id ?? null,
        recent,
        previous: prev?.plan ?? null,
      });

      (async () => {
        try {
          const res = await fetch("/api/compose", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body,
            signal: controller.signal,
          });
          if (!res.ok || !res.body) {
            let code: ComposeErrorCode = "provider_failure";
            try {
              code = ((await res.json()) as { code: ComposeErrorCode }).code ?? code;
            } catch {}
            handleEvent({ t: "error", requestId, revisionId: active.current?.revisionId ?? "", code, partial: false });
            return;
          }
          const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
          let buffer = "";
          let completed = false;
          for (;;) {
            const { value, done } = await reader.read();
            if (done) break;
            buffer += value;
            let nl: number;
            while ((nl = buffer.indexOf("\n")) >= 0) {
              const line = buffer.slice(0, nl).trim();
              buffer = buffer.slice(nl + 1);
              if (!line) continue;
              try {
                const ev = JSON.parse(line) as ComposeEvent;
                if (ev.t === "complete" || ev.t === "error") completed = true;
                handleEvent(ev);
              } catch {}
            }
          }
          // The connection ended without a verdict: a disconnect.
          if (!completed && active.current?.requestId === requestId) {
            handleEvent({
              t: "error",
              requestId,
              revisionId: active.current.revisionId ?? "",
              code: "provider_failure",
              partial: true,
            });
          }
        } catch {
          if (!controller.signal.aborted && active.current === a) {
            handleEvent({
              t: "error", requestId, revisionId: a.revisionId ?? "",
              code: "provider_failure", partial: a.modules.length > 0,
            });
          }
        }
      })();
    },
    [announce, contextProject, handleEvent],
  );

  const stop = React.useCallback(() => {
    const a = active.current;
    if (!a && lastHeld.current) {
      // The answer arrived but is still behind the thinking frame: drop it.
      lastHeld.current = null;
      setStatus("stopped");
      setSubmitted(null);
      setNotice({ kind: "stopped" });
      announce(statusCopy({ kind: "stopped" }));
      return;
    }
    if (!a) return;
    abort.current?.abort();
    const partialShown = a.live && a.modules.length > 0;
    if (partialShown && currentRef.current) {
      const rev = { ...currentRef.current, modules: a.modules, complete: false };
      setCurrent(rev);
      remember(rev);
    }
    finishActive();
    setStatus("stopped");
    setSubmitted(null);
    setNotice({ kind: "stopped" });
    announce(statusCopy({ kind: "stopped" }));
  }, [announce, remember, finishActive]);

  const retry = React.useCallback(() => {
    if (lastPrompt.current) submit(lastPrompt.current);
  }, [submit]);

  const openPending = React.useCallback(() => {
    if (!pending) return;
    show(pending, currentRef.current ? "refine" : "assemble");
    setNotice(null);
  }, [pending, show]);

  const restore = React.useCallback(
    (id: string) => {
      const rev = revisionsRef.current.find((r) => r.id === id);
      if (!rev) return;
      const prev = currentRef.current;
      if (prev) prev.scrollY = window.scrollY;
      // No regeneration and no entrance replay: swap and restore the
      // reading position.
      flushSync(() => setCurrent({ ...rev, initialKeys: rev.modules.map((m) => m.key) }));
      jumpTo(rev.scrollY);
      setNotice(null);
    },
    [],
  );

  const reset = React.useCallback(() => {
    lastHeld.current = null;
    abort.current?.abort();
    finishActive();
    setQueue([]);
    setCurrent(null);
    setRevisions([]);
    setPending(null);
    setSubmitted(null);
    setStatus("idle");
    setNotice(null);
    setContextProject(null);
    setCompare([]);
    setCompareOverflow(null);
    jumpTo(0);
    composer.current?.focus("");
  }, [finishActive]);

  // A shared view is shown once per tab; returning to the route keeps
  // whatever the visitor has done since.
  const seed = React.useCallback(
    (rev: Revision) => {
      if (revisionsRef.current.some((r) => r.id === rev.id)) return;
      setCurrent(rev);
      remember(rev);
    },
    [remember],
  );

  const toggleCompare = React.useCallback((p: { id: string; title: string }) => {
    setCompareOverflow(null);
    setCompare((list) => {
      if (list.some((x) => x.id === p.id)) return list.filter((x) => x.id !== p.id);
      if (list.length >= 2) {
        setCompareOverflow(p);
        return list;
      }
      return [...list, p];
    });
  }, []);

  const replaceCompare = React.useCallback(
    (removeId: string) => {
      if (!compareOverflow) return;
      setCompare((list) => [...list.filter((x) => x.id !== removeId), compareOverflow]);
      setCompareOverflow(null);
    },
    [compareOverflow],
  );

  // The queue: a follow-up sent while a page is building waits its turn.
  const build = useBuild();
  const thinking = (status === "requesting" || status === "assembling") && current?.requestId !== inflight;
  const busy = status === "requesting" || status === "assembling" || build.phase === "think" || build.phase === "place";
  const enqueue = React.useCallback(
    (raw: string) => {
      const prompt = raw.trim();
      if (!prompt) return;
      if (!busy) return submit(prompt);
      if (queue.some((x) => x.prompt === prompt)) return;
      if (queue.length >= QUEUE_LIMIT) return announce("The queue is full.");
      setQueue((q) => [...q, { id: newId(), prompt }]);
      announce("Queued. It runs when this page is done.");
    },
    [busy, submit, announce, queue],
  );
  const dequeue = React.useCallback((id: string) => setQueue((q) => q.filter((x) => x.id !== id)), []);
  const sendNow = React.useCallback(
    (id: string) => {
      const item = queue.find((x) => x.id === id);
      if (!item) return;
      setQueue((q) => q.filter((x) => x.id !== id));
      submit(item.prompt);
    },
    [queue, submit],
  );
  React.useEffect(() => {
    // A stopped or failed request holds the queue until the visitor acts.
    if (busy || !queue.length || status === "stopped" || status === "failed") return;
    const next = queue[0];
    const t = setTimeout(() => {
      setQueue((q) => q.filter((x) => x.id !== next.id));
      submit(next.prompt);
    }, QUEUE_GAP_MS);
    return () => clearTimeout(t);
  }, [busy, queue, status, submit]);

  const value: Ctx = {
    status,
    notice,
    current,
    revisions,
    pending,
    submitted,
    busy,
    thinking,
    queue,
    enqueue,
    dequeue,
    sendNow,
    offline,
    contextProject,
    compare,
    compareOverflow,
    submit,
    stop,
    retry,
    openPending,
    restore,
    reset,
    setContext: setContextProject,
    toggleCompare,
    replaceCompare,
    clearCompare: () => {
      setCompare([]);
      setCompareOverflow(null);
    },
    dismissCompareOverflow: () => setCompareOverflow(null),
    focusComposer: (draft) => composer.current?.focus(draft),
    registerComposer: (api) => {
      composer.current = api;
    },
    seed,
    announce,
  };

  return (
    <ComposeContext value={value}>
      {children}
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {message}
      </div>
    </ComposeContext>
  );
}

export function statusCopy(n: Exclude<Notice, null> | { kind: "pending" }): string {
  switch (n.kind) {
    case "pending":
      return "Composing your view";
    case "delayed":
      return "This is taking a little longer. You can keep browsing.";
    case "ready":
      return "Your view is ready";
    case "stopped":
      return "Stopped early. This view may be incomplete.";
    case "failed":
      if (n.code === "rate_limited") return "The guide has reached its request limit. You can still browse all work.";
      if (n.code === "unavailable") return "The guide isn’t available right now. You can still browse all work.";
      if (n.code === "invalid_input") return "That request couldn’t be sent. Try rephrasing it.";
      return n.partial
        ? "I could only load part of this view."
        : "I couldn’t load this view. Please try again.";
  }
}
