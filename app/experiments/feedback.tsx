import { ChevronDown, CircleAlert, X } from "honestui/icons";
import s from "./chat.module.css";

export type FileWarning = { name?: string; reason: string };

function Warning({ warning }: { warning: FileWarning }) {
  return (
    <span className={s.warning}>
      {warning.name && <strong title={warning.name}>{warning.name}</strong>}
      {warning.reason}
    </span>
  );
}

export function Feedback({ warnings, remaining, dismiss, id = "feedback" }: {
  id?: string;
  warnings: FileWarning[];
  remaining: number;
  dismiss: () => void;
}) {
  return (
    <div id={id} role="status" data-error={!!warnings.length || remaining < 0}>
      {warnings.length > 0 && (
        <div className={s.problems}>
          <CircleAlert size={17} aria-hidden="true" />
          {warnings.length === 1 ? <Warning warning={warnings[0]} /> : (
            <details>
              <summary>Some files couldn’t be added <ChevronDown size={15} /></summary>
              {warnings.map((warning, i) => <Warning key={i} warning={warning} />)}
            </details>
          )}
          <button type="button" aria-label="Dismiss" onClick={dismiss}><X size={15} /></button>
        </div>
      )}
      {remaining < 200 && (
        <span>{remaining < 0 ? `${-remaining} characters over the limit` : `${remaining} characters left`}</span>
      )}
    </div>
  );
}
