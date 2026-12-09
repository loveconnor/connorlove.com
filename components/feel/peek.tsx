import Image from "next/image";

/**
 * A word with a dotted underline that shows a small piece of real work on
 * hover. Decorative: the word reads the same without it, so the preview is
 * hidden from assistive technology.
 */
export function Peek({
  children,
  src,
  width,
  height,
  hue,
  tilt = -3,
}: {
  children: React.ReactNode;
  src: string;
  width: number;
  height: number;
  hue: string;
  tilt?: number;
}) {
  return (
    <span className="peek" style={{ "--peek-hue": hue, "--peek-tilt": `${tilt}deg` } as React.CSSProperties}>
      {children}
      <span className="peek-card" aria-hidden="true">
        <Image src={src} alt="" width={width} height={height} sizes="240px" quality={75} />
      </span>
    </span>
  );
}
