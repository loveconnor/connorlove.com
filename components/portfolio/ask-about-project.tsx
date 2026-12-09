"use client";

import { useRouter } from "next/navigation";
import { useCompose } from "./compose-provider";

/** Attaches the project as context and returns to the composer. Never sends. */
export function AskAboutProject({ id, title }: { id: string; title: string }) {
  const { setContext, focusComposer } = useCompose();
  const router = useRouter();
  return (
    <button
      type="button"
      className="q-btn"
      onClick={() => {
        setContext({ id, title });
        router.push("/");
        setTimeout(() => focusComposer(), 120);
      }}
    >
      Ask about {title}
    </button>
  );
}
