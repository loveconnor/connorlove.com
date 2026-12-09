import { createAnthropic } from "@ai-sdk/anthropic";
import { createOpenAI } from "@ai-sdk/openai";
import type { LanguageModel } from "ai";

// The guide's model, called directly with your own provider key.
// Set ANTHROPIC_API_KEY or OPENAI_API_KEY. If both are set, Anthropic is
// used unless COMPOSE_PROVIDER=openai. COMPOSE_MODEL overrides the model id.

export type Provider = "anthropic" | "openai";

const DEFAULT_MODEL: Record<Provider, string> = {
  // Anthropic's most recent small, inexpensive model.
  anthropic: "claude-haiku-5-5",
  openai: "gpt-6-luna",
};

function provider(): Provider | null {
  const anthropic = Boolean(process.env.ANTHROPIC_API_KEY);
  const openai = Boolean(process.env.OPENAI_API_KEY);
  const wanted = process.env.COMPOSE_PROVIDER;
  if (wanted === "openai" && openai) return "openai";
  if (wanted === "anthropic" && anthropic) return "anthropic";
  if (anthropic) return "anthropic";
  if (openai) return "openai";
  return null;
}

export type ComposeModel = {
  provider: Provider;
  id: string;
  model: LanguageModel;
  /** Per-provider settings for a short, deterministic selection task. */
  providerOptions: Record<string, Record<string, string | number | boolean | null>>;
};

export function composeModel(): ComposeModel | null {
  const p = provider();
  if (!p) return null;
  const id = process.env.COMPOSE_MODEL || DEFAULT_MODEL[p];
  if (p === "anthropic") {
    return { provider: p, id, model: createAnthropic({ apiKey: process.env.ANTHROPIC_API_KEY })(id), providerOptions: {} };
  }
  return {
    provider: p,
    id,
    model: createOpenAI({ apiKey: process.env.OPENAI_API_KEY })(id),
    // Choosing IDs from a catalog needs no extended reasoning; "none" is
    // fastest and is the setting at which GPT-6 models accept temperature.
    providerOptions: { openai: { reasoningEffort: "none" } },
  };
}
