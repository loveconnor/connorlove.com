// Lets `node` run the TypeScript sources directly: maps "@/..." to the
// project root and resolves extensionless imports to .ts/.tsx files.
import { registerHooks } from "node:module";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve as r } from "node:path";

const root = r(dirname(fileURLToPath(import.meta.url)), "..");

registerHooks({
  // Match the app's plain-text Markdown imports in Node's test runner.
  load(url, ctx, next) {
    if (!url.startsWith("file:") || !url.endsWith(".md")) return next(url, ctx);
    const text = readFileSync(new URL(url), "utf8");
    return { format: "module", source: `export default ${JSON.stringify(text)};`, shortCircuit: true };
  },
  resolve(spec, ctx, next) {
    let target = spec;
    if (spec.startsWith("@/")) target = pathToFileURL(r(root, spec.slice(2))).href;
    if (target.startsWith("file:") || target.startsWith(".")) {
      const p = fileURLToPath(target.startsWith(".") ? new URL(target, ctx.parentURL).href : target);
      if (!/\.[mc]?[jt]sx?$/.test(p)) {
        for (const ext of [".ts", ".tsx", "/index.ts"]) if (existsSync(p + ext)) return next(pathToFileURL(p + ext).href, ctx);
      }
      return next(pathToFileURL(p).href, ctx);
    }
    return next(spec, ctx);
  },
});
