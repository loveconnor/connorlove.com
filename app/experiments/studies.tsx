import type { experiments } from "@/content/experiments";
import { ChatInput } from "./chat-input";
import { ChatPreview } from "./chat-preview";

// Each study supplies a static cover for the index and its live interface.
export const studies = {
  "001": { Cover: ChatPreview, Demo: ChatInput },
} satisfies Record<typeof experiments[number]["id"], {
  Cover: () => React.ReactNode;
  Demo: () => React.ReactNode;
}>;
