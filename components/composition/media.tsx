"use client";
/* eslint-disable @next/next/no-img-element -- <picture> art direction via getImageProps, which next/image cannot render */

import * as React from "react";
import { getImageProps } from "next/image";
import type { Media } from "@/content/registry";
import { ImageViewer } from "@/components/portfolio/dialogs";
import { markInteracting } from "@/components/portfolio/transitions";
import { Disclosure } from "./disclosure";

type Variant = "natural" | "phone" | "thumb";

function Picture({
  media,
  sizes,
  priority,
  useMobile = true,
}: {
  media: Media;
  sizes: string;
  priority?: boolean;
  useMobile?: boolean;
}) {
  const src = media.kind === "video" ? media.poster! : media.src;
  const width = media.kind === "video" ? 1600 : media.width;
  const height = media.kind === "video" ? 900 : media.height;
  const common = { alt: media.alt, sizes, quality: 80 };
  const { props: desk } = getImageProps({ ...common, src, width, height, priority });
  if (!media.mobile || !useMobile) {
    return <img {...desk} alt={media.alt} style={{ width: "100%", height: "auto" }} />;
  }
  const { props: mob } = getImageProps({
    ...common,
    src: media.mobile.src,
    width: media.mobile.width,
    height: media.mobile.height,
    sizes: "100vw",
  });
  const { srcSet: deskSet, ...rest } = desk;
  return (
    <picture>
      <source media="(max-width: 639px)" srcSet={mob.srcSet} width={media.mobile.width} height={media.mobile.height} />
      <source media="(min-width: 640px)" srcSet={deskSet} width={width} height={height} />
      <img {...rest} alt={media.alt} style={{ width: "100%", height: "auto" }} />
    </picture>
  );
}

/** A still artifact with a caption, which opens in a viewer. */
export function Artifact({
  media,
  sizes = "(min-width: 1180px) 1056px, 100vw",
  priority,
  variant = "natural",
  caption = true,
  zoom = true,
}: {
  media: Media;
  sizes?: string;
  priority?: boolean;
  variant?: Variant;
  caption?: boolean;
  zoom?: boolean;
}) {
  const phone = media.height > media.width;
  const frameClass = phone && variant !== "thumb" ? "media is-phone" : "media";
  const style: React.CSSProperties | undefined =
    phone && variant !== "thumb" ? { aspectRatio: "4 / 5" } : variant === "thumb" ? { aspectRatio: "16 / 10" } : undefined;

  const inner = (
    <div className={frameClass} data-media-id={media.id} style={style}>
      {phone && variant !== "thumb" ? (
        (() => {
          const { props } = getImageProps({ src: media.src, width: media.width, height: media.height, alt: media.alt, sizes: "(min-width: 640px) 360px, 60vw", quality: 80, priority });
          return <img {...props} alt={media.alt} />;
        })()
      ) : variant === "thumb" ? (
        (() => {
          // A screenshot resting on a tinted plate; it lifts when its row is hovered.
          const src = media.kind === "video" ? media.poster! : media.src;
          const { props } = getImageProps({ src, width: media.kind === "video" ? 1600 : media.width, height: media.kind === "video" ? 900 : media.height, alt: media.alt, sizes: "(min-width: 768px) 240px, 112px", quality: 75 });
          return (
            <span className="plate" data-project={media.projectId}>
              <img {...props} alt={media.alt} />
            </span>
          );
        })()
      ) : (
        <Picture media={media} sizes={sizes} priority={priority} />
      )}
    </div>
  );

  return (
    <figure>
      {zoom ? (
        <ImageViewer
          media={media}
          trigger={
            <button type="button" className="media-zoom" aria-label={`Enlarge image: ${media.alt}`}>
              {inner}
            </button>
          }
        />
      ) : (
        inner
      )}
      {caption && <figcaption className="caption">{media.caption}</figcaption>}
    </figure>
  );
}

const PLAY_EVENT = "cl:media-play";

/** An authentic screen recording: poster first, real controls, no autoplay. */
export function Recording({ media, priority }: { media: Media; priority?: boolean }) {
  const video = React.useRef<HTMLVideoElement>(null);
  const frame = React.useRef<HTMLDivElement>(null);
  const [started, setStarted] = React.useState(false);
  const [playing, setPlaying] = React.useState(false);
  const id = React.useId();

  React.useEffect(() => {
    const v = video.current;
    const f = frame.current;
    if (!v || !f) return;
    // Only one recording plays at a time.
    const onOther = (e: Event) => {
      if ((e as CustomEvent<string>).detail !== id) v.pause();
    };
    const onHidden = () => {
      if (document.hidden) v.pause();
    };
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) v.pause();
    });
    io.observe(f);
    window.addEventListener(PLAY_EVENT, onOther);
    document.addEventListener("visibilitychange", onHidden);
    return () => {
      io.disconnect();
      window.removeEventListener(PLAY_EVENT, onOther);
      document.removeEventListener("visibilitychange", onHidden);
      v.pause();
    };
  }, [id]);

  // Count each playback once: on while playing, off when it stops.
  React.useEffect(() => {
    if (!playing) return;
    markInteracting(true);
    return () => markInteracting(false);
  }, [playing]);

  const start = () => {
    const v = video.current;
    if (!v) return;
    setStarted(true);
    window.dispatchEvent(new CustomEvent(PLAY_EVENT, { detail: id }));
    v.play().catch(() => {});
    v.focus();
  };

  return (
    <figure>
      <div
        ref={frame}
        className="recording-frame"
        data-media-id={media.id}
        data-started={started ? "" : undefined}
        style={{ "--ar": `${media.width} / ${media.height}` } as React.CSSProperties}
      >
        <video
          ref={video}
          src={media.src}
          poster={media.poster}
          width={media.width}
          height={media.height}
          preload="none"
          playsInline
          controls={started}
          aria-label={media.alt}
          onPlay={() => {
            setPlaying(true);
            window.dispatchEvent(new CustomEvent(PLAY_EVENT, { detail: id }));
          }}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          style={{ visibility: started ? "visible" : "hidden" }}
        />
        {!started && (
          <div className="absolute inset-0">
            <div className="max-sm:hidden h-full">
              {(() => {
                const { props } = getImageProps({ src: media.poster!, width: 1600, height: 900, alt: "", sizes: "(min-width: 1180px) 1056px, 100vw", quality: 80, priority });
                return <img {...props} alt="" className="h-full w-full object-cover" />;
              })()}
            </div>
            {media.mobile && (
              <div className="sm:hidden h-full">
                {(() => {
                  const { props } = getImageProps({ src: media.mobile.src, width: media.mobile.width, height: media.mobile.height, alt: "", sizes: "100vw", quality: 80 });
                  return <img {...props} alt="" className="h-full w-full object-cover" />;
                })()}
              </div>
            )}
            <button type="button" className="play" onClick={start}>
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                <path d="M3 1.8v10.4a.6.6 0 0 0 .9.5l8.4-5.2a.6.6 0 0 0 0-1L3.9 1.3a.6.6 0 0 0-.9.5Z" fill="currentColor" />
              </svg>
              Play recording
              {media.duration && <span className="muted t-caption">{media.duration}</span>}
            </button>
          </div>
        )}
      </div>
      <figcaption className="caption">{media.caption}</figcaption>
      {media.transcript && (
        <Disclosure label="What happens in the recording">
          <ol className="transcript">
            {media.transcript.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ol>
        </Disclosure>
      )}
    </figure>
  );
}

/**
 * A screenshot shown whole on its project's tinted plate, sized by its
 * container. For galleries, posters and openings, where the cell sets the
 * shape and the picture must never be cropped. Opens in the viewer.
 */
export function PlateImage({
  media,
  sizes,
  priority,
  className,
}: {
  media: Media;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const phone = media.height > media.width;
  const { props } = getImageProps({ src: media.src, width: media.width, height: media.height, alt: media.alt, sizes, quality: 80, priority });
  return (
    <ImageViewer
      media={media}
      trigger={
        <button
          type="button"
          className={["plate-img", className].filter(Boolean).join(" ")}
          data-project={media.projectId}
          data-phone={phone ? "" : undefined}
          data-media-id={media.id}
          aria-label={`Enlarge image: ${media.alt}`}
          style={{ "--ar": media.width / media.height } as React.CSSProperties}
        >
          <img {...props} alt={media.alt} />
        </button>
      }
    />
  );
}
