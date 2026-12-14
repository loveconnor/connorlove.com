"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowDown, Maximize2, Minimize2,
  SquarePen, Undo2, X,
} from "honestui/icons";
import {
  fileCount, type Attachment, type Message, type Turn,
} from "@/lib/chat/shared";
import { playSample, sampleReply } from "./answer";
import { Feedback } from "./feedback";
import { Reply } from "./reply";
import { CoverPair } from "./cover-pair";
import { demoModels } from "./demo-models";
import { useModelSettings } from "./chat-menus";
import { ComposerSurface, DropTarget, useDraft } from "./composer";
import { example, type Example } from "./examples";
import { Attachments } from "./attachments";
import s from "./chat.module.css";

function DraftHint({ files }: { files: Attachment[] }) {
  if (files.length === fileCount) return "4 of 4 files attached · Remove one to add another";
  if (files.length > 1) return (
    <>
      <span className={s.mouseHint}>Open to preview · Drag to reorder</span>
      <span className={s.touchHint}>Tap a file to preview or reorder it.</span>
      <span className={s.keyHint}>Enter to preview · Alt + ← or → to reorder · Delete to remove</span>
    </>
  );
  switch (files[0]?.kind) {
    case "video": return "Open the clip to play it or jump between frames.";
    case "image": return "Open the image to zoom in.";
    case "text": return "Open the document to read it.";
    default: return "Enter to send · Shift + Enter for a new line";
  }
}

export function ChatInput() {
  const settings = useModelSettings(demoModels);
  const editor = useDraft();
  const { draft, setDraft, files, setFiles, warnings, setWarnings, remaining, reading, ready,
    input, box, preparation, receivedFiles, attach } = editor;
  const [drag, setDrag] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [cleared, setCleared] = useState<{ turns: Turn[]; draft: string; files: Attachment[]; saved?: Message }>();
  const [pending, setPending] = useState<Turn>();
  const [saved, setSaved] = useState<Message>();
  const [expanded, setExpanded] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const selection = useRef<{ start: number; end: number; top: number; history: number } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const origin = useRef<number | null>(null);
  const log = useRef<HTMLDivElement>(null);
  const controller = useRef<AbortController | null>(null);
  const started = !!turns.length || !!pending;

  function edit(text: string) {
    setDraft(text);
    setWarnings([]);
    input.current?.focus();
  }

  useEffect(() => () => {
    controller.current?.abort();
  }, []);

  function toggleFocus() {
    const field = input.current;
    if (field) {
      selection.current = {
        start: field.selectionStart,
        end: field.selectionEnd,
        top: field.scrollTop,
        history: log.current?.scrollTop ?? 0,
      };
    }
    setExpanded(!expanded);
  }

  // Switching to a modal remounts the editor. Keep the user's place.
  useLayoutEffect(() => {
    const field = input.current;
    const previous = selection.current;
    if (!field || !previous) return;
    selection.current = null;
    if (expanded) dialog.current?.showModal();
    field.focus({ preventScroll: true });
    field.setSelectionRange(previous.start, previous.end);
    field.scrollTo(0, previous.top);
    if (log.current) log.current.scrollTop = previous.history;
  }, [expanded, input]);

  useLayoutEffect(() => {
    const field = box.current;
    if (!field || origin.current === null) return;
    const distance = origin.current - field.getBoundingClientRect().top;
    origin.current = null;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduce && distance) {
      field.animate([{ translate: `0 ${distance}px` }, { translate: "0 0" }],
        { duration: 420, easing: "cubic-bezier(.22,1,.36,1)" });
    }
    if (!expanded) {
      field.closest("section")?.scrollIntoView({ block: "center", behavior: reduce ? "instant" : "smooth" });
    }
  }, [started, expanded, box]);

  useLayoutEffect(() => {
    if (!scrolled && log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [turns, pending, expanded, scrolled]);

  useEffect(() => {
    const list = log.current;
    if (!list || scrolled) return;
    const observer = new ResizeObserver(() => { list.scrollTop = list.scrollHeight; });
    observer.observe(list);
    return () => observer.disconnect();
  }, [started, expanded, scrolled]);

  function tryExample(kind: Example) {
    const message = example(kind);
    setFiles(message.files);
    edit(message.prompt);
  }

  // There is no persisted transcript. Keep one undo point until the next
  // message, so clearing the thread is reversible even with a draft open.
  function newChat() {
    origin.current = box.current?.getBoundingClientRect().top ?? null;
    setCleared({ turns, draft, files, saved });
    setTurns([]);
    setFiles([]);
    setSaved(undefined);
    setScrolled(false);
    edit("");
  }

  function undoNewChat() {
    if (!cleared) return;
    origin.current = box.current?.getBoundingClientRect().top ?? null;
    setTurns(cleared.turns);
    setFiles(cleared.files);
    setSaved(cleared.saved);
    edit(cleared.draft);
    setCleared(undefined);
  }

  async function play(turn: Turn, index: number) {
    const active = new AbortController();
    controller.current = active;
    editor.markReceived(false);
    let reply = turn.reply;
    setScrolled(false);
    setPending(turn);
    input.current?.focus({ preventScroll: true });
    const sample = sampleReply(turn.files, turn.model, index, turn.prompt, turn.reasoning);
    await playSample(sample.slice(reply.length), active.signal, text => {
      reply = turn.reply + text;
      setPending({ ...turn, reply });
    }, matchMedia("(prefers-reduced-motion: reduce)").matches);

    if (reply) {
      setTurns(list => [...list, { ...turn, reply, stopped: active.signal.aborted }]);
    } else if (input.current?.value || receivedFiles.current || preparation.current) {
      setSaved({ prompt: turn.prompt, files: turn.files });
    } else {
      setDraft(turn.prompt);
      setFiles(turn.files);
    }
    controller.current = null;
    setPending(undefined);
  }

  function send() {
    if (!ready || controller.current) return;
    if (!started && box.current) origin.current = box.current.getBoundingClientRect().top;
    setSaved(undefined);
    setCleared(undefined);
    setWarnings([]);
    setDraft("");
    setFiles([]);
    void play({ prompt: draft.trim(), files, model: settings.current.voice, modelId: settings.current.id,
      reasoning: settings.reasoning, reply: "" }, turns.length);
  }

  function resume(turn: Turn, index: number) {
    if (controller.current || index !== turns.length - 1) return;
    setTurns(list => list.slice(0, -1));
    void play({ ...turn, stopped: false }, index);
  }

  const chat = (
    <div className={s.scene} data-started={started} data-busy={!!pending} data-drag={drag}
      onDragOver={e => {
        if (e.dataTransfer.types.includes("Files")) { e.preventDefault(); setDrag(!preparation.current); }
      }}
      onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDrag(false); }}
      onDrop={e => {
        if (!e.dataTransfer.files.length) return;
        e.preventDefault();
        setDrag(false);
        void attach(Array.from(e.dataTransfer.files));
      }}>
      {expanded && <div className={s.local}>Local demo</div>}
      <div className={s.actions}>
        {started && !pending && !reading && (
          <button onClick={newChat}><SquarePen size={16} /> New chat</button>
        )}
        {cleared && !draft && !files.length && !reading && (
          <button onClick={undoNewChat} aria-label="Undo new chat"><Undo2 size={16} /> Undo</button>
        )}
        <button aria-label={expanded ? "Exit focus view" : "Open focus view"}
          title={expanded ? "Exit focus view" : "Open focus view"}
          onClick={toggleFocus}>
          {expanded ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
        </button>
      </div>
      <div className={s.chat}>
        {started && (
          <div className={s.history}>
            <div className={s.log} role="log" aria-label="Conversation" aria-busy={!!pending} ref={log} data-lenis-prevent="" tabIndex={0}
              onScroll={e => {
                const el = e.currentTarget;
                setScrolled(el.scrollHeight - el.scrollTop - el.clientHeight > 36);
              }}>
              {(pending ? [...turns, pending] : turns).map((turn, i) => (
                <div key={i} className={s.turn}>
                  <div className={s.question}>
                    <Attachments files={turn.files} />
                    {turn.prompt && <span>{turn.prompt}</span>}
                  </div>
                  <Reply turn={turn} pending={turn === pending}
                    onResume={turn.stopped && !pending && !reading && i === turns.length - 1 ?
                      () => resume(turn, i) : undefined}
                    onEdit={!draft && !files.length && !pending && !reading ?
                      () => { setFiles(turn.files); edit(turn.prompt); } : undefined}
                    onCheck={line => setTurns(current => current.map((item, index) => {
                      if (index !== i) return item;
                      const lines = item.reply.split("\n");
                      lines[line] = lines[line].replace(/^[□☑]/u, box => box === "□" ? "☑" : "□");
                      return { ...item, reply: lines.join("\n") };
                    }))} />
                </div>
              ))}
            </div>
            {scrolled && <button className={s.down} aria-label="Latest message" onClick={() => setScrolled(false)}><ArrowDown size={16} /></button>}
          </div>
        )}
        <ComposerSurface editor={editor} pending={!!pending} started={started} send={send}
          stop={() => controller.current?.abort()} container={expanded ? dialog : undefined}
          id="sample-message" feedbackId="feedback" demo settings={settings} />
        <div className={s.below}>
          <Feedback warnings={warnings} remaining={remaining} dismiss={() => {
            setWarnings([]);
            input.current?.focus({ preventScroll: true });
          }} />
          {saved && (
            <div className={s.saved}>
              <button disabled={!!reading} onClick={() => {
                setSaved(draft || files.length ? { prompt: draft, files } : undefined);
                setFiles(saved.files);
                edit(saved.prompt);
              }}>Restore previous draft</button>
              <button aria-label="Discard previous draft" onClick={() => setSaved(undefined)}><X size={15} /></button>
            </div>
          )}
          {!saved && !warnings.length && !reading && remaining >= 200 && (!started || !!files.length) && (
            !draft && !files.length ?
              <div className={s.prompts} aria-label="Example drafts" role="group">
                <button onClick={() => tryExample("covers")}><CoverPair /> <span>Compare covers</span></button>
                <button onClick={() => tryExample("notes")}><span aria-hidden="true" className={s.notepad} /> <span>Summarize notes</span></button>
                <button onClick={() => tryExample("invite")}><span aria-hidden="true" className={s.mail}><i /></span> <span>Write an invite</span></button>
              </div> :
              <span className={s.hint} data-files={!!files.length}>
                <DraftHint files={files} />
              </span>
          )}
        </div>
      </div>
      {drag && <DropTarget count={files.length} />}
    </div>
  );

  return expanded ? (
    <>
      <div className={s.placeholder} aria-hidden="true" />
      <dialog className={s.dialog} ref={dialog} onCancel={e => {
        if (e.target === e.currentTarget) toggleFocus();
      }} aria-label="Chat in focus view">{chat}</dialog>
    </>
  ) : chat;
}
