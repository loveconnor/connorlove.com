import Image from "next/image";
import { covers } from "./covers";
import s from "./chat.module.css";

export function CoverPair() {
  return (
    <span className={s.flat} aria-hidden="true">
      {(["b", "a"] as const).map(id => (
        <Image key={id} src={covers[id]} alt="" width={60} height={78} unoptimized draggable={false} />
      ))}
    </span>
  );
}
