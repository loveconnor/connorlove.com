import { ClaudeAI, GoogleIcon, OpenAI } from "honestui/logos";
import type { Model } from "@/lib/chat/shared";
import type { ChatModel } from "./chat-menus";

const standard = ["low", "medium", "high"] as const;
const extended = [...standard, "xhigh"] as const;

// Illustrative choices only. Every selection resolves to a local writing sample.
export const demoModels: (ChatModel & { voice: Model })[] = [
  { provider: "OpenAI", icon: <OpenAI size={17} />, id: "gpt-5.4", name: "GPT-5.4", voice: "thinking", description: "Structured answers", reasoning: extended },
  { provider: "OpenAI", icon: <OpenAI size={17} />, id: "gpt-5.4-mini", name: "GPT-5.4 mini", voice: "instant", description: "Concise replies", reasoning: standard, defaultReasoning: "low" },
  { provider: "OpenAI", icon: <OpenAI size={17} />, id: "gpt-5.3-codex", name: "GPT-5.3 Codex", shortName: "Codex 5.3", voice: "creative", description: "Creative drafts", reasoning: extended },
  { provider: "Anthropic", icon: <ClaudeAI size={17} />, id: "claude-opus-4-6", name: "Claude Opus 4.6", shortName: "Opus 4.6", voice: "creative", description: "Creative drafts", reasoning: standard },
  { provider: "Anthropic", icon: <ClaudeAI size={17} />, id: "claude-sonnet-4-6", name: "Claude Sonnet 4.6", shortName: "Sonnet 4.6", voice: "thinking", description: "Structured answers", reasoning: standard },
  { provider: "Anthropic", icon: <ClaudeAI size={17} />, id: "claude-haiku-4-5", name: "Claude Haiku 4.5", shortName: "Haiku 4.5", voice: "instant", description: "Concise replies" },
  { provider: "Google", icon: <GoogleIcon size={16} />, id: "gemini-3.1-pro", name: "Gemini 3.1 Pro", shortName: "Gemini Pro", voice: "thinking", description: "Structured answers", reasoning: standard },
  { provider: "Google", icon: <GoogleIcon size={16} />, id: "gemini-3-flash", name: "Gemini 3 Flash", shortName: "3 Flash", voice: "instant", description: "Concise replies", reasoning: standard, defaultReasoning: "low" },
  { provider: "Google", icon: <GoogleIcon size={16} />, id: "gemini-2.5-flash", name: "Gemini 2.5 Flash", shortName: "2.5 Flash", voice: "creative", description: "Creative drafts", reasoning: standard },
];
