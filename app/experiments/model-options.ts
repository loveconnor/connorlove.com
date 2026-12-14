import type { ReactNode } from "react";
import type { Reasoning } from "@/lib/chat/shared";

export type ChatModel = {
  id: string;
  name: string;
  shortName?: string;
  description?: string;
  provider?: string;
  icon?: ReactNode;
  reasoning?: readonly Reasoning[];
  defaultReasoning?: Reasoning;
};

export function modelEffort(model: ChatModel, saved?: Reasoning): Reasoning | undefined {
  const levels = model.reasoning ?? [];
  if (saved && levels.includes(saved)) return saved;
  const initial = model.defaultReasoning ?? "medium";
  return levels.includes(initial) ? initial : levels[0];
}

export function providerName(item: ChatModel) {
  return item.provider ?? "Other";
}

export function filterModels(items: readonly ChatModel[], provider: string, query: string) {
  const term = query.trim().toLowerCase();
  if (!term) return items.filter(item => providerName(item) === provider);
  const words = term.split(/\s+/);
  return items.filter(item => {
    const text = [item.name, item.id, providerName(item), item.description].join(" ").toLowerCase();
    return words.every(word => text.includes(word));
  });
}
