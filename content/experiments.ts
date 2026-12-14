export const series = "Weekly experiments in interface design and interaction.";

// Newest first. Keep published numbers stable when adding a study.
export const experiments = [
  {
    id: "001",
    date: "2026-12-13",
    title: "The AI chat input",
    question: "How do you add files and switch models without losing your train of thought?",
    instruction: "Interactive demo with sample replies. Messages and files stay on your device.",
    notes: [
      {
        title: "Start with a draft",
        body: "I wanted the examples to be editable. Compare covers puts two images and a question in the field so you can change the wording, swap the order or bring your own work.",
      },
      {
        title: "Look inside a clip",
        body: "Move across a video thumbnail to skim six frames. Open the clip to play it or jump straight to a frame. The original stays on your device.",
      },
      {
        title: "Switch without losing your place",
        body: "Pick a model or use the control beside it to set the reasoning level in the same step. Each model remembers your choice. Your draft and files stay in place.",
      },
    ],
  },
] as const;

export function issueDate(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
  });
}
