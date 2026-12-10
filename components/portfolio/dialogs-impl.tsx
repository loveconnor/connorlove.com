"use client";
/* eslint-disable @next/next/no-img-element -- the viewer shows the original file at full size */

import * as React from "react";
import {
  Dialog,
  DialogBody,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPopup,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Media } from "@/content/registry";
import { markInteracting } from "./transitions";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/composition/copy-button";
import { useCompose, type Revision } from "./compose-provider";

// Loaded on first intent (hover, focus, or press) by ./lazy-dialogs, so
// Base UI's dialog stays out of the initial bundle.

export type Controlled = {
  open: boolean;
  setOpen: (open: boolean) => void;
  finalFocus: React.RefObject<HTMLElement | null>;
};

export function HowItWorksDialog({ open, setOpen, finalFocus, offline }: Controlled & { offline?: boolean }) {
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogPopup className="dlg w-[520px]" finalFocus={finalFocus}>
        <DialogHeader>
          <DialogTitle>How this works</DialogTitle>
          <DialogDescription>An AI guide that arranges published work. It doesn’t write it.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <div className="dlg-text">
            <p>
              When you ask for something, an AI model chooses which of Connor’s projects, images, recordings, and facts
              answer it, and how to arrange them. It can only pick from a reviewed catalog. It can’t write new claims
              about Connor, and anything it can’t answer is marked as not documented.
            </p>
            <p>
              Your request is sent to an AI provider (Anthropic or OpenAI) to compose the view, under that
              provider’s terms. This site doesn’t save your questions: earlier views live in this browser tab and are
              gone when you close it or start over. Server logs keep timings and error codes, not your words.
            </p>
            <p>Shared links contain the arrangement of public work only, never your question.</p>
            <p>If the guide is unavailable, the portfolio still works as an ordinary site.</p>
            {offline && (
              <p className="muted">
                Development mode: no AI credentials are configured, so a simple keyword planner stands in for the model.
              </p>
            )}
          </div>
        </DialogBody>
      </DialogPopup>
    </Dialog>
  );
}

export function EarlierViewsDialog({ open, setOpen, finalFocus }: Controlled) {
  const { revisions, current, restore, reset } = useCompose();
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogPopup className="dlg w-[440px]" finalFocus={finalFocus}>
        <DialogHeader>
          <DialogTitle>Earlier views</DialogTitle>
          <DialogDescription>Views from this tab, newest first. Opening one doesn’t ask the guide again.</DialogDescription>
        </DialogHeader>
        <DialogBody className="dlg-body">
          {revisions.length === 0 ? (
            <p className="dlg-empty">No views yet. Ask the guide something and it will appear here.</p>
          ) : (
            <ol className="views">
              {revisions.map((r) => {
                const showing = r.id === current?.id;
                return (
                  <li key={r.id}>
                    <button
                      type="button"
                      className="view-row"
                      aria-current={showing ? "true" : undefined}
                      onClick={() => {
                        setOpen(false);
                        restore(r.id);
                      }}
                    >
                      <span className="view-main">
                        <span className="view-q">{r.shared ? "Shared view" : `“${r.prompt}”`}</span>
                        <span className="view-h">{r.frame.heading}</span>
                      </span>
                      <span className="view-state">
                        {showing ? "Showing" : !r.complete ? "Incomplete" : null}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          )}
        </DialogBody>
        <DialogFooter>
          <Button
            variant="ghost"
            onClick={() => {
              setOpen(false);
              reset();
            }}
          >
            Start over
          </Button>
          <Button onClick={() => setOpen(false)}>Done</Button>
        </DialogFooter>
      </DialogPopup>
    </Dialog>
  );
}

export function ShareViewDialog({ open, setOpen, finalFocus, rev }: Controlled & { rev: Revision }) {
  const [url, setUrl] = React.useState<string | null>(null);
  const [state, setState] = React.useState<"idle" | "creating" | "error">("idle");

  const create = async () => {
    if (!rev.plan) return;
    setState("creating");
    try {
      const res = await fetch("/api/share", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ plan: rev.plan }),
      });
      if (!res.ok) throw new Error();
      const { id } = (await res.json()) as { id: string };
      setUrl(`${window.location.origin}/s/${id}`);
      setState("idle");
    } catch {
      setState("error");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogPopup className="dlg w-[440px]" finalFocus={finalFocus}>
        <DialogHeader>
          <DialogTitle>Share this view</DialogTitle>
          <DialogDescription>
            The link shows this arrangement of public work. Your question and earlier views are not included.
          </DialogDescription>
        </DialogHeader>
        <DialogBody className="dlg-body">
          <figure className="share-preview" aria-label="Preview of the shared page">
            <figcaption className="share-by">Selected work by Connor Love</figcaption>
            <p className="share-heading">{rev.frame.heading}</p>
            <ul className="share-contents">
              {rev.modules.map((m) => (
                <li key={m.key}>{m.label}</li>
              ))}
            </ul>
          </figure>
          {url && (
            <div className="share-url">
              <output>{url.replace(/^https?:\/\//, "")}</output>
              <CopyButton value={url} label="Copy link" className="q-btn !min-h-9 px-3" />
            </div>
          )}
          {state === "error" && <p className="composer-error t-caption mt-3">The link couldn’t be created. Try again.</p>}
        </DialogBody>
        {!url && (
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={create} disabled={state === "creating" || !rev.plan}>
              {state === "creating" ? "Creating…" : "Create link"}
            </Button>
          </DialogFooter>
        )}
      </DialogPopup>
    </Dialog>
  );
}

export function ImageViewerDialog({ open, setOpen, finalFocus, media }: Controlled & { media: Media }) {
  React.useEffect(() => {
    if (!open) return;
    markInteracting(true);
    return () => markInteracting(false);
  }, [open]);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogPopup className="w-[min(1200px,94vw)] max-w-[94vw] max-h-[92dvh]" finalFocus={finalFocus}>
        <DialogHeader>
          <DialogTitle>{media.caption}</DialogTitle>
        </DialogHeader>
        <DialogBody className="!p-4 sm:!p-6">
          <img
            className="viewer-img"
            src={media.kind === "video" ? media.poster : media.src}
            width={media.width}
            height={media.height}
            alt={media.alt}
          />
        </DialogBody>
      </DialogPopup>
    </Dialog>
  );
}
