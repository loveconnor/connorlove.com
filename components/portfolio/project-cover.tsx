import Image from "next/image";
import { mediaById, projectById } from "@/content/registry";
import "./project-cover.css";

// The whole cover is one link. The previews are decorative, with real
// controls and the original artifacts available inside each case study.
function Artwork({ id }: { id: string }) {
  switch (id) {
    case "honestui":
      return (
        <span className="art-ui">
          <span className="ui-selection">
            <span className="ui-example">
              Get started
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 12h16m-7-7 7 7-7 7" />
              </svg>
            </span>
            <svg className="ui-pointer" viewBox="0 0 36 38" stroke="white" strokeLinejoin="round" strokeWidth="2.5">
              <path d="M3 2 33 21 19 23 12 36Z" fill="#141a2d" />
            </svg>
          </span>
          <code>&lt;Button /&gt;</code>
        </span>
      );
    case "handwork":
      return (
        <span className="art-handwork">
          <span className="hw-terminal">
            <Image src="/work/handwork/wordmark.svg" alt="" width={680} height={100} unoptimized />
            <code>v0.1.8 · made by Connor Love</code>
            <code>Describe a task to begin</code>
            <code>/help for commands</code>
          </span>
        </span>
      );
    case "swipz":
      return (
        <span className="art-swipe">
          {["03-liked", "01-happy-hour"].map((file) => (
            <Image key={file} src={`/work/swipz/phone-${file}.webp`} alt="" width={820} height={1757}
              sizes="(max-width: 767px) 38vw, (max-width: 1179px) 19vw, 200px" />
          ))}
        </span>
      );
    case "clove-colors":
      return (
        <span className="art-ramp">
          {["#143728", "#24543c", "#3f7a5a", "#7bb991", "#94ceae", "#bae3ca", "#e3ffee"].map((color, index) => (
            <span key={color} style={{ "--swatch": color, "--step": index - 3 } as React.CSSProperties}>
              {index === 6 && <code>{color.toUpperCase()}</code>}
            </span>
          ))}
        </span>
      );
    case "tokenizer":
      return (
        <span className="art-tokens">
          <span><b>unbelievable</b></span>
          <span><b>un</b><b>bel</b><b>ievable</b></span>
        </span>
      );
    case "lovesans":
      return (
        <span className="art-type">
          <span className="type-legend">LoveSans <span>300 — 700</span></span>
          <span className="type-specimen">
            <Image src="/work/lovesans/specimen.svg" alt="" width={176} height={93} unoptimized />
          </span>
        </span>
      );
    default: {
      const media = mediaById.get(projectById.get(id)!.coverId)!;
      return <Image src={media.poster ?? media.src} alt="" width={media.width} height={media.height} sizes="(max-width: 639px) 100vw, 50vw" />;
    }
  }
}

export function ProjectCover({ id }: { id: string }) {
  return <span aria-hidden="true" className="project-cover"><Artwork id={id} /></span>;
}
