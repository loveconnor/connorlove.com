"use client";

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { ArrowUp, ImagePlus, LoaderCircle, Plus, Square } from "honestui/icons";
import { fileCount, promptLimit, type Attachment } from "@/lib/chat/shared";
import { AttachMenu, ModelMenu, ReasoningMenu, type useModelSettings } from "./chat-menus";
import { Attachments } from "./attachments";
import type { FileWarning } from "./feedback";
import { readAttachment, imageTypes, videoTypes, documentTypes } from "./media";
import s from "./chat.module.css";

export function useDraft() {
  const [draft, setDraft] = useState("");
  const [files, setFiles] = useState<Attachment[]>([]);
  const [warnings, setWarnings] = useState<FileWarning[]>([]);
  const [reading, setReading] = useState("");
  const [preparing, setPreparing] = useState({ name: "", index: 0, total: 0 });
  const input = useRef<HTMLTextAreaElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const preparation = useRef<AbortController | null>(null);
  const fileId = useRef(0);
  // File reading can complete in the same frame that Stop is pressed,
  // before React has committed the next attachment list.
  const receivedFiles = useRef(false);
  const remaining = promptLimit - draft.length;
  const ready = (!!draft.trim() || files.length > 0) && remaining >= 0 && !reading;

  useEffect(() => () => { preparation.current?.abort(); }, []);

  async function attach(items: File[]) {
    if (!items.length || preparation.current) return;
    const focusAtStart = document.activeElement;
    const batchController = new AbortController();
    preparation.current = batchController;
    const { signal } = batchController;
    setReading("Preparing attachments…");
    setWarnings([]);
    let accepted = 0;
    const problems: FileWarning[] = [];
    // Decode sequentially so dropping several phone photos doesn't allocate
    // a full-resolution canvas for every image at the same time.
    const batch = items.slice(0, fileCount + 1);
    for (const [index, item] of batch.entries()) {
      if (files.length + accepted >= fileCount) {
        problems.push({ reason: "You can attach up to four files." });
        break;
      }
      try {
        setPreparing({ name: item.name, index: index + 1, total: Math.min(batch.length, fileCount - files.length) });
        setReading("Preparing preview…");
        const file = await readAttachment(item, signal, setReading);
        if (signal.aborted) break;
        const readyFile = { ...file, original: item, localId: ++fileId.current };
        accepted++;
        receivedFiles.current = true;
        setFiles(current => [...current, readyFile].slice(0, fileCount));
      } catch (reason) {
        if (signal.aborted) break;
        const why = reason instanceof Error ? reason.message : "Couldn’t open file.";
        problems.push({ name: item.name, reason: why });
      }
    }
    preparation.current = null;
    if (!signal.aborted && items.length > batch.length && accepted + files.length < fileCount) {
      problems.push({ reason: "Choose the remaining files separately." });
    }
    setReading("");
    setWarnings(problems);
    const focus = document.activeElement;
    if (focus === document.body || focus === focusAtStart || signal.aborted) {
      input.current?.focus({ preventScroll: true });
    }
  }

  return { draft, setDraft, files, setFiles, warnings, setWarnings, remaining, reading, preparing,
    input, box, preparation, receivedFiles, attach, ready,
    markReceived(value: boolean) { receivedFiles.current = value; },
  };
}

type SurfaceProps = {
  editor: ReturnType<typeof useDraft>;
  pending: boolean;
  started?: boolean;
  demo?: boolean;
  allowAttachments?: boolean;
  id: string;
  feedbackId: string;
  send: () => void;
  stop: () => void;
  settings: ReturnType<typeof useModelSettings>;
  placeholder?: string;
  container?: RefObject<HTMLDialogElement | null>;
};

export function ComposerSurface({ editor, pending, started, id, feedbackId, demo = false, settings,
  send, stop, container, allowAttachments = true, placeholder = "Ask anything…" }: SurfaceProps) {
  const { draft, setDraft, files, setFiles, setWarnings, remaining, reading,
    input, box, preparation, attach, ready } = editor;
  const locked = pending && !demo;
  const { preparing } = editor;
  const more = useRef<HTMLInputElement>(null);

  useLayoutEffect(() => {
    const field = input.current!;
    const resize = () => {
      field.style.setProperty("height", "auto");
      field.style.setProperty("height", field.scrollHeight + "px");
    };
    resize();
    let width = field.clientWidth;
    const observer = new ResizeObserver(() => {
      if (field.clientWidth === width) return;
      width = field.clientWidth;
      resize();
    });
    observer.observe(field);
    return () => observer.disconnect();
  }, [draft, container, input]);

  return (
    <div ref={box} className={s.box} data-ready={ready}>
      <div className={s.paper}>
        {allowAttachments && (
          <input ref={more} hidden multiple type="file" aria-label="Choose more files"
            accept={[imageTypes, videoTypes, documentTypes].join(",")}
            onChange={event => {
              void attach(Array.from(event.target.files ?? []));
              event.target.value = "";
            }} />
        )}
        <Attachments files={files} after={reading ? (
          <div className={s.reading} role="status">
            <LoaderCircle size={19} />
            <span><strong>{preparing.name}</strong>
              <small>{preparing.total > 1 && `${Math.min(preparing.index, preparing.total)}/${preparing.total} · `}{reading}</small>
            </span>
            <button type="button" onClick={() => preparation.current?.abort()}>Cancel</button>
          </div>
        ) : files.length > 0 && files.length < fileCount && allowAttachments && !locked ? (
          <button type="button" className={s.more} aria-label="Add more files" title="Add more files"
            onClick={() => more.current?.click()}><Plus size={19} /></button>
        ) : null} onChange={locked ? undefined : next => {
          if (next.length < files.length) input.current?.focus({ preventScroll: true });
          editor.markReceived(next.length > 0);
          setFiles(next);
          setWarnings([]);
        }} />
        <label className={s.line}>
          <textarea id={id} ref={input} readOnly={locked} value={draft} rows={1} aria-label="Message" data-lenis-prevent=""
            aria-invalid={remaining < 0} aria-describedby={feedbackId}
            placeholder={files.length ? files.length > 1 ? "Ask about these files…" : "Ask about this file…" : started ? "Ask a follow-up…" : placeholder}
            onPaste={e => {
              if (allowAttachments && !locked && e.clipboardData.files.length) {
                e.preventDefault();
                void attach(Array.from(e.clipboardData.files));
              }
            }}
            onChange={e => { setDraft(e.target.value); setWarnings([]); }}
            onKeyDown={e => {
              if (e.nativeEvent.isComposing || e.keyCode === 229) return;
              if (e.key === "Escape" && reading) { e.preventDefault(); preparation.current?.abort(); return; }
              if (e.key === "Escape" && pending) { e.preventDefault(); stop(); }
              if (e.key === "Enter" && !e.shiftKey && (e.metaKey || e.ctrlKey || matchMedia("(pointer: fine)").matches)) {
                e.preventDefault();
                send();
              }
            }} />
        </label>
      </div>
      <div className={s.tools}>
        {allowAttachments && <AttachMenu count={files.length} disabled={!!reading || locked} container={container} onFiles={attach} />}
        <ModelMenu settings={settings} container={container} finalFocus={input} />
        <ReasoningMenu settings={settings} container={container} finalFocus={input} />
        <button type="button" className={s.send} disabled={!pending && !ready} aria-label={pending ? "Stop reply" : "Send message"}
          onClick={() => pending ? stop() : send()}>
          <ArrowUp size={21} /><Square size={14} fill="currentColor" />
          <span aria-hidden="true">{pending ? "Stop · Esc" : "Send · Enter"}</span>
        </button>
      </div>
    </div>
  );
}


export function DropTarget({ count }: { count: number }) {
  const room = fileCount - count;
  return (
    <div className={s.drop}>
      <ImagePlus size={28} />
      {room ? "Drop to attach" : "Four files attached"}
      <small>{room ? `${room} ${room === 1 ? "slot" : "slots"} available` : "Remove a file to make space"}</small>
    </div>
  );
}
