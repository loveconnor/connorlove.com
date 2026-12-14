import s from "./chat.module.css";

export function Illustration({ kind }: { kind: "photos" | "video" | "text" }) {
  return (
    <svg className={s.illustration} data-art={kind} viewBox="0 0 40 40" width="40" height="40" fill="none"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {kind === "photos" && <>
        <g transform="rotate(-12 18 19)">
          <rect x="3" y="5" width="28" height="26" rx="4" fill="#ffab5b" stroke="#8f511a" strokeOpacity=".25"/>
          <circle cx="11" cy="13" r="4" fill="#fff0bf"/>
        </g>
        <g transform="rotate(7 22 23)">
          <rect x="7" y="10" width="30" height="25" rx="4" fill="#fff" stroke="#12172d" strokeOpacity=".13"/>
          <rect x="9" y="12" width="26" height="21" rx="2.5" fill="#96ccff"/>
          <circle cx="27" cy="18" r="3" fill="#fffbdc"/>
          <path d="M9 28 17 19 31 33H12Q9 33 9 30Z" fill="#3562ae"/>
          <path d="m16 33 12-10 7 5v2q0 3-3 3Z" fill="#557ffa"/>
        </g>
      </>}
      {kind === "video" && <g transform="rotate(-6 20 20)">
        <rect x="4" y="8" width="32" height="25" rx="5" fill="#313144" stroke="#151528"/>
        <rect x="6" y="13" width="28" height="15" rx="2" fill="#9275ef"/>
        <path d="M17 16.5v8l7-4Z" fill="#fff" stroke="#fff"/>
        <path d="M9 10.5h22M9 30.5h22" stroke="#fff" strokeOpacity=".78" strokeDasharray="2 4" strokeWidth="1.5"/>
      </g>}
      {kind === "text" && <g transform="rotate(7 20 20)">
        <rect x="5" y="8" width="24" height="28" rx="3" fill="#77ba9c" transform="rotate(-13 17 22)"/>
        <path d="M10 7q0-3 3-3h13l7 7v22q0 3-3 3H13q-3 0-3-3Z" fill="#fffef7" stroke="#241f17" strokeOpacity=".2"/>
        <path d="M26 4v5q0 2 2 2h5" fill="#dbe3dd"/>
        <path d="M15 14h7M15 19h13m-13 4h13m-13 4h9" stroke="#477766" strokeWidth="1.7"/>
      </g>}
    </svg>
  );
}
