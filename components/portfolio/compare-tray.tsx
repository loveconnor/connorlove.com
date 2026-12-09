"use client";

import { useCompose } from "./compose-provider";

/** Appears once a project is selected for comparison. Never infers intent. */
export function CompareTray() {
  const { compare, compareOverflow, dismissCompareOverflow, replaceCompare, clearCompare, submit, status } = useCompose();
  if (compare.length === 0 && !compareOverflow) return null;
  const running = status === "requesting" || status === "assembling";

  if (compareOverflow) {
    return (
      <div className="tray" data-wide="" role="region" aria-label="Compare projects">
        <span>Compare works with two projects. Replace one with {compareOverflow.title}?</span>
        <span className="flex flex-wrap gap-x-4">
          {compare.map((p) => (
            <button key={p.id} type="button" className="q-btn" onClick={() => replaceCompare(p.id)}>
              Replace {p.title}
            </button>
          ))}
          <button type="button" className="q-btn is-muted" onClick={dismissCompareOverflow}>
            Keep current
          </button>
        </span>
      </div>
    );
  }

  return (
    <div className="tray" role="region" aria-label="Compare projects">
      <span>
        {compare.length === 1 ? `${compare[0].title} selected. Choose one more to compare.` : `${compare[0].title} and ${compare[1].title}`}
      </span>
      {compare.length === 2 && (
        <button
          type="button"
          className="q-btn tray-primary"
          disabled={running}
          onClick={() => {
            submit(`Compare ${compare[0].title} and ${compare[1].title}.`);
            clearCompare();
          }}
        >
          Compare these
        </button>
      )}
      <button type="button" className="q-btn is-muted" onClick={clearCompare}>
        Clear
      </button>
    </div>
  );
}
