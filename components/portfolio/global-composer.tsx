"use client";

import { usePathname, useRouter } from "next/navigation";
import { Composer } from "./composer";
import { queueAsk } from "./handoff";

type P = { id: string; title: string };

/**
 * The composer on every page that is not the home canvas. It is the same
 * component, docked; sending carries the question home, where it builds.
 */
export function GlobalComposer({ projects }: { projects: P[] }) {
  const path = usePathname();
  const router = useRouter();
  if (path === "/" || path === "/contact" || path.startsWith("/s/")) return null;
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
