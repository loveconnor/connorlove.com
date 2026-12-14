import { useEffect, useState } from "react";
import { Check, Copy, Pencil, Play } from "honestui/icons";
import type { Turn } from "@/lib/chat/shared";
import { demoModels } from "./demo-models";
import s from "./chat.module.css";

function CopyReply({ text }: { text: string }) {
  const [state, setState] = useState("Copy");
  useEffect(() => {
    if (state === "Copy") return;
    const timer = setTimeout(() => setState("Copy"), 1800);
    return () => clearTimeout(timer);
  }, [state]);
  return (
    <button onClick={async () => {
      try {
        await navigator.clipboard.writeText(text);
        setState("Copied");
      } catch {
        setState("Select text to copy");
      }
    }}>
      {state === "Copied" ? <Check size={14} /> : <Copy size={14} />} <span aria-live="polite">{state}</span>
    </button>
  );
}

// The checkbox characters in the sample copy double as plain-text fallbacks.
export function Reply({ turn, pending, onEdit, onResume, onCheck }: {
  turn: Turn;
  pending: boolean;
  onEdit?: () => void;
  onResume?: () => void;
  onCheck: (line: number) => void;
}) {
  const model = demoModels.find(item => item.id === turn.modelId);
  const lines = turn.reply.trimEnd().split("\n");
  return (
    <div className={s.reply}>
      <div className={s.author}>
        {model?.icon}{model?.name}
        {turn.reasoning && <span>{turn.reasoning === "xhigh" ? "Extra high" : turn.reasoning}</span>}
        <span>{turn.stopped ? "Stopped" : "Sample reply"}</span>
      </div>
      {!turn.reply ?
        <span className={s.wait} aria-label="Preparing sample"><i /><i /><i /></span> :
        <div className={s.copy} aria-busy={pending}>
          {lines.map((line, index) => {
            if (/^[□☑]/u.test(line)) {
              const done = line.startsWith("☑");
              return (
                <label className={s.task} key={index} data-done={done}>
                  <input type="checkbox" checked={done} disabled={pending} onChange={() => onCheck(index)} />
                  <Check size={13} aria-hidden="true" />
                  <span>{line.slice(2)}</span>
                </label>
              );
            }
            const [head, rest] = line.split(" · ");
            return (
              <div key={index} className={line ? s.sentence : s.space}>
                {rest ? <><strong>{head}</strong> · {rest}</> : line}
              </div>
            );
          })}
        </div>
      }
      {!pending && (
        <div className={s.utilities}>
          {onResume && <button onClick={onResume}><Play size={14} /> Continue</button>}
          <CopyReply key={turn.reply} text={turn.reply} />
          {onEdit && <button onClick={onEdit}><Pencil size={14} /> Edit prompt</button>}
        </div>
      )}
    </div>
  );
}
