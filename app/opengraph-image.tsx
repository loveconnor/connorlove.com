import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Connor Love — Designer & developer. What would you like to see?";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OG() {
  const font = await readFile(join(process.cwd(), "lib/og/HostGrotesk-Regular.ttf"));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#f8f8f6", color: "#191c1a", padding: 72, fontFamily: "Host" }}>
        <div style={{ display: "flex", gap: 16, fontSize: 28 }}>
          <span>Connor Love</span>
          <span style={{ color: "#626763" }}>Designer &amp; developer</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <div style={{ fontSize: 84, letterSpacing: "-0.03em", lineHeight: 1.05 }}>What would you like to see?</div>
          <div style={{ display: "flex", alignItems: "center", width: 760, height: 76, border: "2px solid #858b85", borderRadius: 10, background: "#fff", padding: "0 24px", fontSize: 30, color: "#737873" }}>
            For example, “I’m hiring a design engineer.”
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Host", data: font, weight: 400, style: "normal" }] },
  );
}
