// Bundle the same surface used by 001 without its sample replies, routing or site shell.
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";

const temp = mkdtempSync(join(tmpdir(), "chat-composer-"));
const directory = join(temp, "chat-composer");
const source = resolve("app/experiments");
const files = ["chat-composer.tsx", "composer.tsx", "attachments.tsx", "chat-art.tsx",
  "chat-menus.tsx", "model-options.ts", "feedback.tsx", "frames.ts", "media.ts", "preview.tsx",
  "chat.module.css"];
try {
  mkdirSync(directory);
  for (const file of files) {
    let code = readFileSync(join(source, file), "utf8")
      .replaceAll("@/lib/chat/shared", "./shared")
      .replaceAll("honestui/icons", "lucide-react")
      .replace('import Image from "next/image";\n', "")
      .replaceAll("<Image unoptimized", "<img");
    if (file === "chat.module.css") code = readFileSync(new URL("./base.css", import.meta.url), "utf8") + "\n" + code;
    if (code.includes("@/") || code.includes('from "next/')) throw new Error("Site dependency in " + file);
    writeFileSync(join(directory, file), code);
  }
  copyFileSync("lib/chat/shared.ts", join(directory, "shared.ts"));
  copyFileSync(new URL("./README.md", import.meta.url), join(directory, "README.md"));
  execFileSync("zip", ["-q", "-X", "-r", "component.zip", "chat-composer"], { cwd: temp });
  mkdirSync("public/experiments", { recursive: true });
  copyFileSync(join(temp, "component.zip"), "public/experiments/chat-composer.zip");
} finally {
  rmSync(temp, { recursive: true, force: true });
}
