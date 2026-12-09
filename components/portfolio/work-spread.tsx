import Link from "next/link";
import Image from "next/image";

export type WorkItem = {
  id: string;
  title: string;
  kind: string;
  year: string | number;
  summary: string;
  src: string;
  w: number;
  h: number;
};

/* Each position in the spread: grid columns, plate shape, and whether it
   drops below its neighbour. The pattern repeats if more work is added. */
const SPOTS = [
  { col: "1 / -1", ar: "2 / 1", drop: false, size: "100vw" },
  { col: "1 / 8", ar: "16 / 11", drop: false, size: "60vw" },
  { col: "8 / -1", ar: "5 / 4", drop: true, size: "40vw" },
  { col: "1 / 6", ar: "5 / 4", drop: true, size: "40vw" },
  { col: "6 / -1", ar: "16 / 11", drop: false, size: "60vw" },
  { col: "3 / 11", ar: "16 / 9", drop: false, size: "70vw" },
];

export function WorkSpread({ items }: { items: WorkItem[] }) {
  return (
    <ol className="ws">
      {items.map((p, i) => {
        const s = SPOTS[i % SPOTS.length];
        return (
          <li
            key={p.id}
            className="ws-item"
            data-drop={s.drop || undefined}
            style={{ "--col": s.col } as React.CSSProperties}
          >
            <Link href={`/projects/${p.id}`} className="ws-link">
              <span className="ws-plate plate" data-project={p.id} style={{ aspectRatio: s.ar }}>
                <Image src={p.src} alt="" width={p.w} height={p.h} sizes={`(max-width: 767px) 100vw, ${s.size}`} priority={i < 2} />
              </span>
              <span className="ws-cap">
                <span className="ws-no" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="ws-name">{p.title}</span>
                <span className="ws-kind">
                  {p.kind} · {p.year}
                </span>
              </span>
              <span className="ws-sum">{p.summary}</span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
