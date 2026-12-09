"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import type { Media } from "@/content/registry";
import type { Revision } from "./compose-provider";

// Dialog triggers are ordinary buttons. The dialogs themselves (Base UI via
// HonestUI) load on first hover, focus, or press, and stay mounted after, so
// their exit animation and focus return still work.

const load = () => import("./dialogs-impl");
const How = dynamic(() => load().then((m) => m.HowItWorksDialog), { ssr: false });
const Earlier = dynamic(() => load().then((m) => m.EarlierViewsDialog), { ssr: false });
const Share = dynamic(() => load().then((m) => m.ShareViewDialog), { ssr: false });
const Viewer = dynamic(() => load().then((m) => m.ImageViewerDialog), { ssr: false });

type Trigger = React.ReactElement<React.ButtonHTMLAttributes<HTMLButtonElement> & { ref?: React.Ref<HTMLButtonElement> }>;

function useLazy() {
  const [open, setOpen] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);
  const ref = React.useRef<HTMLButtonElement | null>(null);
  // Close when the route is hidden, so returning never finds a dialog open.
  React.useLayoutEffect(() => () => setOpen(false), []);
  const arm = (t: Trigger) =>
    React.cloneElement(t, {
      ref,
      "aria-haspopup": "dialog",
      onPointerEnter: () => void load(),
      onFocus: () => void load(),
      onClick: () => {
        setMounted(true);
        setOpen(true);
      },
    });
  return { open, setOpen, mounted, ref, arm };
}

export function HowItWorks({ trigger, offline }: { trigger: Trigger; offline?: boolean }) {
  const d = useLazy();
  return (
    <>
      {d.arm(trigger)}
      {d.mounted && <How open={d.open} setOpen={d.setOpen} finalFocus={d.ref} offline={offline} />}
    </>
  );
}

export function EarlierViews({ trigger }: { trigger: Trigger }) {
  const d = useLazy();
  return (
    <>
      {d.arm(trigger)}
      {d.mounted && <Earlier open={d.open} setOpen={d.setOpen} finalFocus={d.ref} />}
    </>
  );
}

export function ShareView({ trigger, rev }: { trigger: Trigger; rev: Revision }) {
  const d = useLazy();
  return (
    <>
      {d.arm(trigger)}
      {d.mounted && <Share key={rev.id} open={d.open} setOpen={d.setOpen} finalFocus={d.ref} rev={rev} />}
    </>
  );
}

export function ImageViewer({ trigger, media }: { trigger: Trigger; media: Media }) {
  const d = useLazy();
  return (
    <>
      {d.arm(trigger)}
      {d.mounted && <Viewer open={d.open} setOpen={d.setOpen} finalFocus={d.ref} media={media} />}
    </>
  );
}
