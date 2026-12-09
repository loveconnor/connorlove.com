"use client";

import * as React from "react";

// The name at the foot of every page. Hovered, it is selected the way a
// layer is in a design file: the name drops to outline view inside a
// selection frame with its real size, and the letter under the pointer is
// the one picked out, filled in its own box. Decorative: hidden from
// assistive technology (the footer already says the name).

export function FooterMark({ name }: { name: string }) {
  const ref = React.useRef<HTMLParagraphElement>(null);
  const [on, setOn] = React.useState(false);
  const [size, setSize] = React.useState("");
  const [pick, setPick] = React.useState<number | null>(null);

  const enter = (e: React.PointerEvent) => {
    if (e.pointerType === "touch") return;
    const r = ref.current?.getBoundingClientRect();
    if (r) setSize(`${Math.round(r.width)} × ${Math.round(r.height)}`);
    setOn(true);
  };
  const leave = () => {
    setOn(false);
    setPick(null);
  };

  return (
    <div className="ft-mark-wrap" data-on={on || undefined} onPointerEnter={enter} onPointerLeave={leave} aria-hidden="true">
      <p ref={ref} className="ft-mark">
        {[...name].map((c, i) =>
          c === " " ? (
            <span key={i} className="ft-gap">
              {" "}
            </span>
          ) : (
            <span key={i} data-pick={pick === i || undefined} onPointerEnter={() => setPick(i)}>
              {c}
            </span>
          ),
        )}
      </p>
      <span className="ft-sel">
        <i />
        <i />
        <i />
        <i />
        <span className="ft-sel-name">{name}</span>
        <span className="ft-sel-size">{size}</span>
      </span>
    </div>
  );
}
