import Image from "next/image";

/** The portrait, as a print on the page. */
export function TiltPortrait() {
  return (
    <div className="ab-portrait-wrap">
      <div className="ab-portrait">
        <Image
          src="/work/connor/portrait.webp"
          alt="Connor Love, smiling, on stone steps in front of a domed building in Columbus"
          width={840}
          height={1050}
          sizes="(max-width: 767px) 80vw, 360px"
          priority
        />
        <span className="ab-place">Columbus, Ohio</span>
      </div>
    </div>
  );
}
