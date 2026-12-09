"use client";

import * as React from "react";

/** A labeled disclosure. The state flips immediately; the height eases. */
export function Disclosure({
  label,
  children,
  defaultOpen = false,
}: {
  label: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = React.useState(defaultOpen);
  const id = React.useId();
  return (
    <div>
      <button
        type="button"
        className="q-btn is-muted disclosure-btn"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
      >
        <svg className="chev" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
          <path d="M4.5 2.5 8 6l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {label}
      </button>
      <div id={id} className="disclosure-panel" data-open={open ? "" : undefined} inert={!open}>
        <div>{children}</div>
      </div>
    </div>
  );
}
