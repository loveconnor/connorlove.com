import { createHash, randomUUID } from "node:crypto";
import { Output, simulateReadableStream, streamText, type LanguageModel } from "ai";
import { CONTENT_VERSION } from "@/content/registry";
import { compilePlan, PlanCompiler } from "@/lib/composition/compiler";
import { offlinePlan } from "@/lib/composition/offline";
import { SYSTEM_PROMPT, userPrompt } from "@/lib/composition/prompt";
import {
  BODY_LIMIT,
  composeRequestSchema,
  generationElementSchema,
  normalizeElement,
  type ComposeRequest,
  type GenerationElement,
  type Plan,
} from "@/lib/composition/schema";
import type { ComposeErrorCode, ComposeEvent } from "@/lib/composition/types";
import { allowGeneration, clientKey, sameOrigin } from "@/lib/server/limits";
import { composeModel } from "@/lib/server/model";

const DEADLINE_MS = Number(process.env.COMPOSE_DEADLINE_MS ?? 25_000);

const offlineAllowed = () => process.env.NODE_ENV !== "production" && process.env.COMPOSE_OFFLINE !== "0";

function fail(status: number, code: ComposeErrorCode) {
  return Response.json({ code }, { status, headers: { "cache-control": "no-store" } });
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail(403, "invalid_input");

  const raw = await req.text();
  if (raw.length > BODY_LIMIT) return fail(413, "invalid_input");
  let body: ComposeRequest;
  try {
    const parsed = composeRequestSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return fail(400, "invalid_input");
    body = parsed.data;
  } catch {
    return fail(400, "invalid_input");
  }

  // The previous plan comes from the client, so it is untrusted too: it is
  // recompiled against the current registry and dropped if it no longer holds.
  let previous: Plan | null = null;
  if (body.previous) {
    const compiled = compilePlan(body.previous);
    previous = compiled.ok ? compiled.value.plan : null;
  }
  const request: ComposeRequest = { ...body, previous };

  const live = composeModel();
  const mode = live ? "model" : offlineAllowed() ? "offline" : null;
  if (!mode) return fail(503, "unavailable");
  if (!allowGeneration(clientKey(req))) return fail(429, "rate_limited");

  const requestId = body.requestId;
  const revisionId = randomUUID();
  const started = Date.now();
  const deadline = AbortSignal.timeout(DEADLINE_MS);
  const signal = AbortSignal.any([req.signal, deadline]);
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let closed = false;
      const send = (event: ComposeEvent) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
        } catch {
          closed = true;
        }
      };
      const ids = { requestId, revisionId };
      send({ t: "start", ...ids, mode });

      let sent = 0;
      let outcome: string = "complete";
      let family: string | undefined;
      let rejections: string[] = [];

      try {
        for (let attempt = 0; attempt < 2; attempt++) {
          const compiler = new PlanCompiler();
          let providerError = false;
          let frameOk = false;
          let framePending: ComposeEvent | null = null;

          const result = streamText({
            model: live ? live.model : offlineModel(request),
            providerOptions: live?.providerOptions,
            instructions: SYSTEM_PROMPT,
            prompt:
              userPrompt(request) +
              (attempt > 0 ? "\n\nThe previous attempt was invalid. Start with one frame, then valid modules using catalog IDs only." : ""),
            output: Output.array({ element: generationElementSchema, maxItems: 7 }),
            maxOutputTokens: 2600,
            temperature: 0.2,
            abortSignal: signal,
            maxRetries: 1,
            onError: () => {
              providerError = true;
            },
          });

          let index = 0;
          let early = false;
          for await (const element of result.elementStream) {
            if (signal.aborted) break;
            const normalized = normalizeElement(element as GenerationElement);
            if (index++ === 0) {
              if (!normalized.ok || normalized.value.type !== "frame") {
                early = true;
                break;
              }
              const frame = compiler.acceptFrame(normalized.value);
              if (!frame.ok) {
                early = true;
                break;
              }
              frameOk = true;
              family = frame.value.family;
              // The frame waits for its first module, so a frame is never
              // shown alone.
              framePending = { t: "frame", ...ids, frame: frame.value };
              continue;
            }
            if (!normalized.ok || normalized.value.type === "frame") {
              compiler.rejections.push("schema");
              continue;
            }
            const mod = compiler.acceptModule(normalized.value);
            if (!mod.ok) continue;
            if (framePending) {
              send(framePending);
              framePending = null;
            }
            send({ t: "module", ...ids, module: mod.value });
            sent++;
          }
          // Let the SDK settle so provider errors surface here.
          if (!early && !signal.aborted) await Promise.resolve(result.output).catch(() => undefined);
          rejections = compiler.rejections;

          if (signal.aborted) break;
          const done = compiler.finish();
          if (done.ok) {
            const contentHash = createHash("sha256")
              .update(CONTENT_VERSION + JSON.stringify(done.value.plan))
              .digest("hex")
              .slice(0, 16);
            send({
              t: "complete",
              ...ids,
              plan: done.value.plan,
              contentHash,
              // Development only: what the compiler refused, for tuning the prompt.
              ...(process.env.NODE_ENV === "development" ? { rejections: compiler.rejections } : {}),
            });
            outcome = "complete";
            break;
          }
          if (providerError) {
            outcome = "provider_failure";
            send({ t: "error", ...ids, code: "provider_failure", partial: sent > 0 });
            break;
          }
          // One repair, and only before anything was shown.
          if (sent > 0 || attempt === 1) {
            outcome = "invalid_composition";
            send({ t: "error", ...ids, code: "invalid_composition", partial: sent > 0 });
            break;
          }
          if (!frameOk) rejections.push("frame");
        }
        if (signal.aborted) {
          outcome = deadline.aborted ? "deadline" : "aborted";
          if (deadline.aborted) send({ t: "error", ...ids, code: "deadline", partial: sent > 0 });
        }
      } catch (error) {
        if (signal.aborted) {
          outcome = deadline.aborted ? "deadline" : "aborted";
          if (deadline.aborted) send({ t: "error", ...ids, code: "deadline", partial: sent > 0 });
        } else {
          outcome = "provider_failure";
          send({ t: "error", ...ids, code: "provider_failure", partial: sent > 0 });
          console.error("[compose] provider error", requestId, error instanceof Error ? error.name : "unknown");
        }
      } finally {
        // Operational log: IDs, timings, counts. Never the visitor's text.
        console.info(
          JSON.stringify({
            evt: "compose",
            requestId,
            revisionId,
            mode,
            outcome,
            family,
            modules: sent,
            rejections,
            ms: Date.now() - started,
          }),
        );
        if (!closed) {
          closed = true;
          try {
            controller.close();
          } catch {}
        }
      }
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "application/x-ndjson; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });
}

// ─── Development stand-in ─────────────────────────────────────────────────

function asElement(el: Record<string, unknown>): GenerationElement {
  return {
    type: el.type as GenerationElement["type"],
    family: null,
    density: null,
    headingId: null,
    projectId: null,
    presentation: null,
    mediaId: null,
    factIds: null,
    projectIds: null,
    axes: null,
    actionIds: null,
    reasonId: null,
    ...el,
  } as GenerationElement;
}

/** Streams a keyword-rule plan as structured-output text, like a provider. */
function offlineModel(req: ComposeRequest): LanguageModel {
  const plan = offlinePlan(req);
  const json = JSON.stringify({ elements: [plan.frame, ...plan.modules].map((e) => asElement(e)) });
  const pieces = json.match(/[\s\S]{1,48}/g) ?? [json];
  const usage = {
    inputTokens: { total: 0, noCache: 0, cacheRead: undefined, cacheWrite: undefined },
    outputTokens: { total: 0, text: 0, reasoning: undefined },
  };
  return {
    specificationVersion: "v4",
    provider: "offline",
    modelId: "keyword-rules",
    supportedUrls: {},
    doGenerate: async () => {
      throw new Error("not supported");
    },
    doStream: async () => ({
      stream: simulateReadableStream({
        initialDelayInMs: 450,
        chunkDelayInMs: 14,
        chunks: [
          { type: "text-start", id: "t" },
          ...pieces.map((delta) => ({ type: "text-delta", id: "t", delta })),
          { type: "text-end", id: "t" },
          { type: "finish", finishReason: { unified: "stop", raw: undefined }, usage },
        ],
      }),
    }),
  } as unknown as LanguageModel;
}
