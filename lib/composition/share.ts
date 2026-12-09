import { deflateRawSync, inflateRawSync } from "node:zlib";
import { compilePlan } from "./compiler";
import type { Plan } from "./schema";

// A shared view is a public descriptor: the plan's IDs, a schema version,
// and a creation date. No question, no history. The descriptor is encoded in
// the link itself, so there is no store to keep in sync, and it is resolved
// against the current registry every time it is opened: retired content
// cannot survive in an old link.

const SCHEMA_VERSION = 1;

type Descriptor = { v: number; p: Plan; c: string };

export function encodeShare(plan: Plan): string {
  const d: Descriptor = { v: SCHEMA_VERSION, p: plan, c: new Date().toISOString().slice(0, 10) };
  return deflateRawSync(Buffer.from(JSON.stringify(d)), { level: 9 }).toString("base64url");
}

export function decodeShare(id: string) {
  if (id.length > 4000 || !/^[A-Za-z0-9_-]+$/.test(id)) return null;
  try {
    const d = JSON.parse(inflateRawSync(Buffer.from(id, "base64url"), { maxOutputLength: 64 * 1024 }).toString("utf8")) as Descriptor;
    if (d.v !== SCHEMA_VERSION) return null;
    const compiled = compilePlan(d.p);
    return compiled.ok ? compiled.value : null;
  } catch {
    return null;
  }
}
