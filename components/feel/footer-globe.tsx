"use client";

import * as React from "react";
import dynamic from "next/dynamic";

// The footer scene: a dotted globe from HonestUI's shaders, turned to
// Columbus, that visitors can drag. It loads only when the footer is near.
// A late network failure in this optional decoration must leave the page
// (including any unsent experiment draft) intact.
const Globe = dynamic(() => import("./globe-impl").catch(() => () => null), { ssr: false });

function useColumbusTime() {
  const [time, setTime] = React.useState<string | null>(null);
  React.useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour: "numeric", minute: "2-digit" });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);
  return time;
}

export function FooterGlobe() {
  const ref = React.useRef<HTMLDivElement>(null);
  const [near, setNear] = React.useState(false);
  const time = useColumbusTime();

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "600px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="footer-scene">
      <div className="globe-wrap" aria-hidden="true">
        {near && <Globe />}
      </div>
      <p className="globe-note">
        Columbus, Ohio{time && <span className="muted"> · {time}</span>}
        <span className="globe-hint" aria-hidden="true">
          drag to spin
        </span>
      </p>
    </div>
  );
}
