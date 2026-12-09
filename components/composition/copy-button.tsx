"use client";

import * as React from "react";
import { useCompose } from "@/components/portfolio/compose-provider";

/** Copies text; the label reads “Copied” for 1.6s and is announced once. */
export function CopyButton({ value, label, className = "q-btn is-muted" }: { value: string; label: string; className?: string }) {
  const [copied, setCopied] = React.useState(false);
  const { announce } = useCompose();
  React.useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(t);
  }, [copied]);
  return (
    <button
      type="button"
      data-sound="copy"
      className={className}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          announce("Copied");
        } catch {
          announce("Couldn’t copy. Select the text instead.");
        }
      }}
    >
      {copied ? "Copied" : label}
    </button>
  );
}
