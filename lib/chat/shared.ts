// The three choices are fictional voices in a local interaction study.
export const models = {
  instant: { name: "Instant", description: "Concise and direct" },
  thinking: { name: "Thinking", description: "Practical and structured" },
  creative: { name: "Creative", description: "Creative and exploratory" },
} as const;
export type Model = keyof typeof models;
export const choices = Object.keys(models) as Model[];

export const promptLimit = 4000;
export const textLimit = 24_000;
export const fileCount = 4;
export const maxImageBytes = 12_000_000;

export type Photo = { kind: "image"; name: string; src: string; width: number; height: number; original?: File; cover?: "a" | "b" };
export type Clip = {
  kind: "video";
  name: string;
  width: number;
  height: number;
  duration: number;
  frames: { time: number; src: string }[];
  original: File;
};
export type Note = { kind: "text"; name: string; text: string; original?: File; sample?: "notes" };
// A filename is not an identity. Two local files can have the same name.
// The built-in samples have unique, fixed names and need no local ID.
export type Attachment = (Photo | Note | Clip) & { localId?: number };
export type Message = { prompt: string; files: Attachment[] };
export type Reasoning = "low" | "medium" | "high" | "xhigh";
export type Turn = Message & { modelId: string; reasoning?: Reasoning; reply: string; model: Model; stopped?: boolean };
