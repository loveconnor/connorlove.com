import Image from "next/image";
import { useEffect, useRef, useState, type RefObject } from "react";
import type { Clip, Photo } from "@/lib/chat/shared";
import s from "./chat.module.css";

export function timestamp(seconds: number) {
  if (seconds < 1) return seconds.toFixed(1) + "s";
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}

function useLocalSource(ref: RefObject<HTMLImageElement | HTMLVideoElement | null>, file?: File) {
  useEffect(() => {
    const element = ref.current;
    if (!file || !element) return;
    const url = URL.createObjectURL(file);
    element.src = url;
    return () => URL.revokeObjectURL(url);
  }, [ref, file]);
}

export function Picture({ photo }: { photo: Photo }) {
  const image = useRef<HTMLImageElement>(null);
  useLocalSource(image, photo.original);
  return <Image unoptimized ref={image} src={photo.src} width={photo.width} height={photo.height} alt={photo.name} />;
}

export function VideoPreview({ clip }: { clip: Clip }) {
  const video = useRef<HTMLVideoElement>(null);
  useLocalSource(video, clip.original);
  const [position, setPosition] = useState(0);
  return (
    <div className={s.player}>
      <video ref={video} controls muted playsInline preload="metadata" poster={clip.frames[0].src}
        aria-label={clip.name} width={clip.width} height={clip.height}
        onTimeUpdate={e => setPosition(e.currentTarget.currentTime)} />
      <div className={s.strip} role="group" aria-label="Jump to a frame">
        {clip.frames.map(({ time, src }, index) => (
          <button type="button" key={time} aria-label={`Jump to ${clip.duration < 6 ? time.toFixed(1) + "s" : timestamp(time)}`}
            aria-current={index === Math.min(clip.frames.length - 1, Math.floor(position / clip.duration * clip.frames.length))}
            onClick={() => {
              const player = video.current;
              if (!player) return;
              player.currentTime = time;
              setPosition(time);
            }}>
            <Image unoptimized src={src} width={clip.width} height={clip.height} alt="" />
            <span>{clip.duration < 6 ? time.toFixed(1) + "s" : timestamp(time)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
