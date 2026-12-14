"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Reasoning } from "@/lib/chat/shared";
import { useModelSettings, type ChatModel } from "./chat-menus";
import { ComposerSurface, DropTarget, useDraft } from "./composer";
import { Feedback } from "./feedback";
import s from "./chat.module.css";

export type { ChatModel, Reasoning };
export type Submission = { prompt: string; model?: string; provider?: string; reasoning?: Reasoning; files: File[] };
export type ChatComposerProps = {
  onSend: (message: Submission, signal: AbortSignal) => void | Promise<void>;
  initialModel?: string;
  models?: readonly ChatModel[];
  onModelChange?: (model: string) => void;
  onReasoningChange?: (level: Reasoning) => void;
  placeholder?: string;
  allowAttachments?: boolean;
};

/** A transport-independent input. The host app owns the conversation. */
export function ChatComposer({ onSend, initialModel, models = [], onModelChange, onReasoningChange,
  placeholder, allowAttachments = true }: ChatComposerProps) {
  const editor = useDraft();
  const settings = useModelSettings(models, initialModel, onModelChange, onReasoningChange);
  const id = useId();
  const feedbackId = id + "-feedback";
  const active = useRef<AbortController | null>(null);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);

  useEffect(() => () => {
    active.current?.abort();
    active.current = null;
  }, []);

  function stop() {
    active.current?.abort();
    active.current = null;
    setBusy(false);
    editor.input.current?.focus({ preventScroll: true });
  }

  async function send() {
    if (active.current || !editor.ready || editor.preparation.current) return;
    const request = new AbortController();
    active.current = request;
    setBusy(true);
    editor.setWarnings([]);
    try {
      await onSend({
        model: settings.current?.id,
        provider: settings.current?.provider,
        reasoning: settings.reasoning,
        prompt: editor.draft.trim(),
        files: allowAttachments ? editor.files.flatMap(file => file.original ? [file.original] : []) : [],
      }, request.signal);
      if (active.current !== request) return;
      editor.setDraft("");
      editor.setFiles([]);
    } catch {
      if (active.current === request) {
        editor.setWarnings([{ reason: "Couldn’t send. Your draft is ready to retry." }]);
      }
    } finally {
      if (active.current === request) {
        active.current = null;
        setBusy(false);
        editor.input.current?.focus({ preventScroll: true });
      }
    }
  }

  return (
    <div className={s.scene} data-standalone="" data-busy={busy}
      onDragOver={e => {
        if (!e.dataTransfer.types.includes("Files")) return;
        e.preventDefault();
        setDrag(allowAttachments && !busy && !editor.reading);
      }}
      onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDrag(false); }}
      onDrop={e => {
        if (!e.dataTransfer.files.length) return;
        e.preventDefault();
        setDrag(false);
        if (allowAttachments && !active.current) void editor.attach(Array.from(e.dataTransfer.files));
      }}>
      <div className={s.chat}>
        <ComposerSurface editor={editor} id={id} feedbackId={feedbackId} settings={settings}
          allowAttachments={allowAttachments} placeholder={placeholder} pending={busy} send={send} stop={stop} />
        <div className={s.below}>
          <Feedback id={feedbackId} warnings={editor.warnings} remaining={editor.remaining}
            dismiss={() => editor.setWarnings([])} />
        </div>
      </div>
      {drag && <DropTarget count={editor.files.length} />}
    </div>
  );
}
