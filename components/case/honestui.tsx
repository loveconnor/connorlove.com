"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Toggle } from "./toggle";

const ACCENTS = { blue: "#2457d6", orange: "#e0621b" } as const;

/**
 * The idea from HonestUI's own demo: change a component, and the source you
 * own changes with it. The button here is HonestUI's real Button.
 */
export function HonestUIPlay() {
  const [round, setRound] = React.useState(false);
  const [tall, setTall] = React.useState(false);
  const [bold, setBold] = React.useState(false);
  const [accent, setAccent] = React.useState<keyof typeof ACCENTS>("blue");

  const classes = [round && "rounded-full", tall && "h-12 px-6", bold && "font-semibold"].filter(Boolean) as string[];
  const fill = ACCENTS[accent];

  return (
    <div className="sig-hui">
      <div className="sig-hui-stage" style={{ "--hui-accent": fill } as React.CSSProperties}>
        <Button
          className={["transition-all duration-300", ...classes].join(" ")}
          style={{ "--button-fill": fill, "--button-hover": `color-mix(in oklab, ${fill} 88%, black)` } as React.CSSProperties}
        >
          Get started
        </Button>
        <div className="sig-hui-controls">
          <Toggle label="Round the corners" on={round} onChange={setRound} />
          <Toggle label="Make it taller" on={tall} onChange={setTall} />
          <Toggle label="Bolder label" on={bold} onChange={setBold} />
          <Toggle label="Orange accent" on={accent === "orange"} onChange={(v) => setAccent(v ? "orange" : "blue")} />
        </div>
      </div>
      <pre className="sig-code" aria-label="The source in your project">
        <code>
          <span className="c-muted">{"// components/get-started.tsx: yours to edit"}</span>
          {"\n"}
          <span className="c-key">{"<Button"}</span>
          {classes.length > 0 && (
            <>
              {" "}
              <span className="c-attr">className</span>=<span className="c-str">{`"${classes.join(" ")}"`}</span>
            </>
          )}
          {accent === "orange" && (
            <>
              {"\n  "}
              <span className="c-attr">style</span>={"{{ "}
              <span className="c-str">{`"--button-fill": "${fill}"`}</span>
              {" }}"}
            </>
          )}
          <span className="c-key">{">"}</span>
          {"\n  Get started\n"}
          <span className="c-key">{"</Button>"}</span>
        </code>
      </pre>
    </div>
  );
}
