import type { Message } from "@/lib/chat/shared";
import { covers } from "./covers";

export type Example = "covers" | "notes" | "invite";
export const invite = "Write a short invitation for the launch of Form magazine at the bookshop on May 8.";

export function example(kind: Example): Message {
  if (kind === "invite") return { prompt: invite, files: [] };
  if (kind === "covers") return {
    prompt: "Which cover reads better as a thumbnail? Suggest one edit for each.",
    files: (["a", "b"] as const).map(cover => ({
      kind: "image", name: `Cover ${cover.toUpperCase()}.svg`, src: covers[cover], cover,
      width: 600, height: 780,
    })),
  };
  return {
    prompt: "Turn these notes into a short checklist grouped by owner. Flag anything still undecided.",
    files: [{
      kind: "text", name: "Studio notes.txt", sample: "notes",
      text: [
        "Form — issue 01", "Monday production meeting", "",
        "Maya will send both cover options to the printer for a proof by Thursday.",
        "We’ll print 350 copies. Still split between uncoated and recycled stock.",
        "Ren has the contributor bios. Two portraits still need credits before Friday.",
        "Launch at the bookshop, May 8. Need to check if the shop has a projector.",
        "Ren is handling invitations. Hold them until Maya confirms the proof.",
      ].join("\n"),
    }],
  };
}
