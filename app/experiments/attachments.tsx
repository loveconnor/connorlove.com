import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Film, X, ZoomIn, ZoomOut } from "honestui/icons";
import { type Clip, type Attachment } from "@/lib/chat/shared";
import { Picture, timestamp, VideoPreview } from "./preview";
import { formatSize } from "./media";
import s from "./chat.module.css";

type Props = {
  files: Attachment[];
  after?: ReactNode;
  onChange?: (next: Attachment[]) => void;
};

function details(file: Attachment) {
  if (file.kind === "video") return `${timestamp(file.duration)} · ${formatSize(file.original.size)}`;
  if (file.kind === "image") return `${file.width} × ${file.height}`;
  const lines = file.text.trimEnd().split(/\r\n?|\n/).length;
  return `${formatSize(file.original?.size ?? new Blob([file.text]).size)} · ${lines} ${lines === 1 ? "line" : "lines"}`;
}

function DocumentIcon({ extension }: { extension: string }) {
  return (
    <svg className={s.documentIcon} data-format={extension} width="36" height="40" viewBox="0 0 36 40" aria-hidden="true">
      <path d="M9 2h14l9 9v23a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4Z"
        fill="white" stroke="#c8ced9" />
      <path d="M23 2v6a3 3 0 0 0 3 3h6" fill="#e7ebf2" stroke="#c8ced9" strokeLinejoin="round" />
      <path d="M10 10h8m-8 5h16m-16 4h12" stroke="#b3bdcb" strokeWidth="1.6" strokeLinecap="round" />
      <g>
        <rect x="1" y="22" width="28" height="13" rx="3" fill="currentColor" />
        <text x="15" y="31.5" textAnchor="middle" fill="white" fontFamily="system-ui, sans-serif"
          fontSize={extension.length > 3 ? 8 : 9} fontWeight="750" letterSpacing="0">{extension}</text>
      </g>
    </svg>
  );
}

function ClipThumbnail({ clip }: { clip: Clip }) {
  const [frame, setFrame] = useState<number | null>(null);
  const still = clip.frames[frame ?? 0];
  return (
    <span className={s.scrub} onPointerMove={e => {
      if (e.pointerType === "touch" || e.buttons) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const i = Math.floor((e.clientX - rect.left) / rect.width * clip.frames.length);
      setFrame(Math.max(0, Math.min(clip.frames.length - 1, i)));
    }} onPointerLeave={() => setFrame(null)}>
      <Image unoptimized src={still.src} width={clip.width} height={clip.height} alt="" draggable={false} />
      <span className={s.film}><Film size={13} />{timestamp(frame === null ? clip.duration : still.time)}</span>
      <span className={s.track} aria-hidden="true">
        {clip.frames.map(({ time, src }, i) => (
          <i key={time} data-current={i === frame}>
            <Image unoptimized src={src} width={32} height={18} alt="" draggable={false} />
          </i>
        ))}
      </span>
    </span>
  );
}

export function Attachments({ files, onChange, after }: Props) {
  const [index, setIndex] = useState<number | null>(null);
  const [large, setLarge] = useState(false);
  const [over, setOver] = useState<number | null>(null);
  const tiles = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const preview = useRef<HTMLDialogElement>(null);
  const dragging = useRef<number | null>(null);
  const positions = useRef(new Map<Element, DOMRect>());
  const file = index === null ? null : files[index];
  const count = files.length;
  useEffect(() => {
    if (file && !preview.current?.open) preview.current?.showModal();
    body.current?.scrollTo(0, 0);
  }, [file]);

  function show(i: number | null) {
    setLarge(false);
    setIndex(i);
  }

  function close() {
    preview.current?.close();
    // A native close event fires later and can steal the first keystroke
    // from a user who has already returned to the draft.
    if (index !== null) {
      tiles.current?.querySelectorAll<HTMLButtonElement>("button[data-film]")[index]?.focus({ preventScroll: true });
    }
    show(null);
  }

  // Keep neighboring thumbnails attached to the same visual objects when
  // a row wraps, an item moves, or one is removed.
  function rememberPositions() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const el of tiles.current?.querySelectorAll("[data-kind]") ?? []) {
      positions.current.set(el, el.getBoundingClientRect());
    }
  }

  useLayoutEffect(() => {
    const before = positions.current;
    for (const [el, start] of before) {
      if (!el.isConnected) continue;
      el.getAnimations().forEach(animation => animation.cancel());
      const end = el.getBoundingClientRect();
      const dx = start.x - end.x;
      const dy = start.y - end.y;
      if (dx || dy) {
        el.animate([{ translate: `${dx}px ${dy}px` }, { translate: "0 0" }],
          { duration: 300, easing: "cubic-bezier(.2,.9,.3,1)" });
      }
    }
    before.clear();
  }, [files]);

  function move(from: number, to: number) {
    if (!onChange || from === to || to < 0 || to >= count) return;
    rememberPositions();
    const next = files.slice();
    next.splice(to, 0, ...next.splice(from, 1));
    onChange(next);
    if (index !== null) setIndex(to);
  }

  function remove(at: number) {
    rememberPositions();
    preview.current?.close();
    show(null);
    onChange?.(files.filter((_, i) => i !== at));
  }

  if (!count && !after) return null;
  return (
    <div className={s.files} ref={tiles} data-editable={!!onChange}
      data-count={count} data-images={files.filter(item => item.kind !== "text").length} aria-label="Attachments" role="group">
      {files.map((item, i) => (
        <div key={item.localId ?? item.name} className={s.tile} data-kind={item.kind} data-cover={item.kind === "image" ? item.cover : undefined} data-over={over === i}
          draggable={!!onChange}
          onDragStart={e => {
            if (!onChange) return;
            dragging.current = i;
            e.dataTransfer.effectAllowed = "move";
            e.dataTransfer.setData("application/x-chat-position", String(i));
          }}
          onDragOver={e => {
            if (dragging.current === null) return;
            e.preventDefault();
            setOver(i);
          }}
          onDragEnd={() => { dragging.current = null; setOver(null); }}
          onDrop={e => {
            if (dragging.current === null) return;
            e.preventDefault();
            move(dragging.current, i);
            dragging.current = null;
            setOver(null);
          }}>
          <button type="button" className={s.thumb} aria-label={item.kind === "image" ? `Preview ${item.name}` :
              `Preview ${item.name} ${details(item)}`} title={item.name} data-film={item.kind === "video"}
            aria-keyshortcuts={onChange ? count > 1 ? "Delete Alt+ArrowLeft Alt+ArrowRight" : "Delete" : undefined}
            onKeyDown={e => {
              if (onChange && e.key === "Delete") {
                e.preventDefault();
                remove(i);
                return;
              }
              if (!onChange || !e.altKey || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
              e.preventDefault();
              move(i, i + (e.key === "ArrowLeft" ? -1 : 1));
            }}
            onClick={() => show(i)}>
            {onChange && item.kind === "video" && (
              <><span className={s.filename}>{item.name}</span>{" "}</>
            )}
            {item.kind === "image" ?
              <Image unoptimized src={item.src} width={item.width} height={item.height} alt="" draggable={false} />
              : item.kind === "video" ? <ClipThumbnail clip={item} /> :
              <span className={s.doc}>
                <DocumentIcon extension={item.name.split(".").pop()?.toUpperCase() || "TXT"} />
                <span><span>{item.name}</span>{" "}<small>{details(item)}</small></span>
              </span>}
            {onChange && item.kind === "image" && (
              <span className={s.filename}>
                <span>{item.cover ? item.name.slice(0, -4) : item.name}</span>
                <span>{details(item)}</span>
              </span>
            )}
          </button>
          {onChange && (
            <button className={s.remove} type="button" aria-label={`Remove ${item.name}`} onClick={() => remove(i)}>
              <X size={13} />
            </button>
          )}
        </div>
      ))}
      {after}
      {file && index !== null && (
        <dialog className={s.viewer} ref={preview} aria-label="Attachment preview"
          onCancel={e => { e.preventDefault(); close(); }}
          onClick={e => { if (e.target === e.currentTarget) close(); }}
          onKeyDown={e => {
            if (e.target instanceof HTMLVideoElement || e.target === body.current) return;
            if (e.key === "ArrowRight") show((index + 1) % count);
            if (e.key === "ArrowLeft") show((index + count - 1) % count);
          }}>
          <div className={s.viewerPanel}>
            <div className={s.viewerHead}>
              <div aria-live="polite">
                <span>{file.name}</span>
                <small>{details(file)} · {index + 1} of {count}</small>
              </div>
              {file.kind === "image" && (
                <button type="button" aria-label={large ? "Fit image" : "Zoom in"} onClick={() => setLarge(!large)}>
                  {large ? <ZoomOut size={18} /> : <ZoomIn size={18} />}
                </button>
              )}
              <button type="button" aria-label="Close preview" onClick={close}><X size={19} /></button>
            </div>
            <div ref={body} className={s.viewerBody} data-large={large} data-lenis-prevent=""
              tabIndex={large || file.kind === "text" ? 0 : undefined}
              role="region" aria-label={large ? "Zoomed image" : "File content"}>
              {file.kind === "image" && <Picture photo={file} />}
              {file.kind === "video" && <VideoPreview key={index} clip={file} />}
              {file.kind === "text" && <pre>{file.text}</pre>}
            </div>
            {(count > 1 || onChange) && (
              <div className={s.viewerFoot}>
                {count > 1 && <>
                  <button type="button" aria-label="Previous file" onClick={() => show((index + count - 1) % count)}><ChevronLeft size={18} /></button>
                  <button type="button" aria-label="Next file" onClick={() => show((index + 1) % count)}><ChevronRight size={18} /></button>
                </>}
                {count > 1 && onChange && <>
                  <button type="button" aria-label="Move earlier" title="Move earlier" disabled={index === 0} onClick={() => move(index, index - 1)}><ArrowLeft size={16} /> Earlier</button>
                  <button type="button" aria-label="Move later" title="Move later" disabled={index === count - 1} onClick={() => move(index, index + 1)}>Later <ArrowRight size={16} /></button>
                </>}
                {onChange && <button type="button" className={s.delete} onClick={() => remove(index)}>Remove</button>}
              </div>
            )}
          </div>
        </dialog>
      )}
    </div>
  );
}
