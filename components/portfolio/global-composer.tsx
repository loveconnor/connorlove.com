"use client";

import { usePathname, useRouter } from "next/navigation";
import { composerMode } from "./composer-mode";
import { Composer } from "./composer";
import { queueAsk } from "./handoff";

type P = { id: string; title: string };

/** A docked question carries the prompt home, where the portfolio builds. */
export function GlobalComposer({ projects }: { projects: P[] }) {
  const path = usePathname();
  const router = useRouter();
  if (composerMode(path) !== "docked") return null;
  const slug = path.match(/^\/projects\/([^/]+)/)?.[1];
  const project = projects.find((p) => p.id === slug) ?? null;
  return (
    <Composer
      key={path}
      docked
      label={project ? `Ask about ${project.title}` : "Ask about my work"}
      placeholder={project ? `Ask about ${project.title}…` : "Ask about my work…"}
      onSend={(prompt) => {
        queueAsk(prompt, project);
        router.push("/");
      }}
    />
  );
}
