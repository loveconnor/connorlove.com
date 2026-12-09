"use client";

import { glideTop } from "@/components/feel/smooth-scroll";

export function BackToTop() {
  return (
    <button type="button" className="ft-top" onClick={() => glideTop()}>
      Back to top
      <span aria-hidden="true">↑</span>
    </button>
  );
}
