# Chat composer

A reusable message input for React 19, TypeScript, and CSS Modules. Copy the entire chat-composer folder into your src directory. The component includes no network client or model provider.

## Install

```sh
npm install @base-ui/react@^1.9.0 lucide-react@^1.91.0
```

## Try it locally

```tsx
"use client";

import { useState } from "react";
import { ChatComposer, type Submission } from "./chat-composer/chat-composer";

export default function Chat() {
  const [messages, setMessages] = useState<Submission[]>([]);
  return (
    <main style={{ maxWidth: 720, margin: "40px auto" }}>
      {messages.map(({ prompt, files, model }, i) => (
        <p key={i}>{model} · {prompt} {files.map(f => f.name).join(", ")}</p>
      ))}
      <ChatComposer
        placeholder="Write a message…"
        models={[{ id: "quick", name: "Quick" }, { id: "deep", name: "Deep" }]}
        onSend={message => setMessages(previous => [...previous, message])}
      />
    </main>
  );
}
```

## Connect your application

Provide your own onSend function. It receives the trimmed prompt, a stable model key, optional provider and reasoning values, and the original browser File objects in display order. A prompt can be empty when files are present. Use your own model IDs and validate them on the server. Omit models for a text and file input with no picker. A single model is selected automatically. With two or more, the picker uses your names, optional descriptions and optional React icons. Use initialModel to set the starting ID and onModelChange to observe switches. Set allowAttachments={false} for a text-only endpoint.

```tsx
<ChatComposer
  models={[
    { id: "quick", name: "Quick", provider: "Local", description: "Short replies" },
    { id: "research", name: "Research", provider: "Studio", description: "Detailed answers",
      reasoning: ["low", "medium", "high"], defaultReasoning: "medium" },
  ]}
  onSend={async ({ prompt, model, provider, reasoning, files }, signal) => {
    const body = new FormData();
    body.set("prompt", prompt);
    if (model) body.set("model", model);
    if (provider) body.set("provider", provider);
    if (reasoning) body.set("reasoning", reasoning);
    files.forEach(file => body.append("files", file));
    const response = await fetch("/your-chat-route", { method: "POST", body, signal });
    if (!response.ok) throw new Error("Send failed");
    // Pass the response to your own conversation state here.
  }}
/>
```

Give every model a unique id across providers. Models with the same provider share a tab. Supply shortName to shorten the toolbar label on narrow screens. Five or more models enable search across providers. Use left and right arrows on a provider to change tabs. Use up and down arrows to move between models, Enter to choose and Escape to cancel.

Set reasoning to the supported subset of low, medium, high and xhigh. With two or more options the effort menu appears. Each model remembers its selection until unmount. onReasoningChange observes explicit changes. Read the effective value from each submission, including after model switches. Map it to your provider’s API on your server.

Resolve after the application accepts the message. The draft clears on success. Reject to retain it and show a retry message. Stop and unmount abort the signal. A late response cannot clear a newer draft. Your application owns authentication, server-side validation, transcript rendering, storage and streaming. Keep model credentials on the server.

## Interaction and styling

- Press Enter on a desktop keyboard to send or Shift+Enter for a line break. Touch keyboards insert a line break. Ctrl+Enter and Command+Enter also send.
- Use the model menu with a mouse or keyboard. It opens as a bottom sheet on phones. Select the effort control beside a model to choose both in one step. Escape backs out without applying the choice.
- Choose, drop, or paste up to four files. Open a preview to inspect or reorder. Drag thumbnails or use Alt and left or right arrow while a thumbnail is focused. Press Delete on a focused thumbnail to remove it. Hover over a clip to scrub its six stills. Use the plus tile to add more files of any supported type. Cancel stops the remaining files and keeps completed previews.
- Photos accept JPEG, PNG and WebP up to 12 MB. Browser-decodable MP4, WebM and MOV clips can be 0.5–60 seconds and up to 30 MB. TXT, MD, CSV and JSON can be up to 24 KB. Enforce your own limits server-side.
- The input fills its parent. Give it at least 240 CSS pixels. Set --chat-accent on a parent to change the send and focus colors. Choose an accent with sufficient contrast against white. Theme defaults live at the top of chat.module.css. The system color scheme applies unless your html element sets data-theme to light or dark. Menus render in a portal. The styles honor reduced motion.
