import { test } from "node:test";
import assert from "node:assert/strict";
import { choices, type Photo, type Note } from "@/lib/chat/shared";
import { playSample, sampleReply } from "@/app/experiments/answer";
import { filterModels, modelEffort } from "@/app/experiments/model-options";
import { example } from "@/app/experiments/examples";

function cover(id: "a" | "b"): Photo {
  return { kind: "image", name: `Cover ${id}.png`, src: "", width: 600, height: 780, cover: id };
}

test("model choices work without credentials and offer different examples", () => {
  assert.equal(new Set(choices.map(model => sampleReply([], model, 0))).size, choices.length);
  for (const model of choices) {
    assert.notEqual(sampleReply([], model, 0), sampleReply([], model, 1));
    assert.ok(sampleReply([], model, 500).length);
  }
});

test("the cover critique follows the order of the two supplied covers", () => {
  const a = cover("a");
  const b = cover("b");
  assert.match(sampleReply([a, b], "instant", 0), /first/);
  assert.match(sampleReply([b, a], "instant", 0), /second/);
  for (const model of choices) {
    assert.notEqual(sampleReply([a, b], model, 0), sampleReply([b, a], model, 0));
  }
});

test("visitors' files never inherit a sample's identity by matching its filename", async () => {
  const note: Note = { kind: "text", name: "Studio notes.txt", text: "Private file" };
  const sample = await example("notes");
  for (const model of choices) {
    const reply = sampleReply([note], model, 0);
    assert.doesNotMatch(reply, /Private file|Maya/);
    assert.match(sampleReply(sample.files, model, 0), /Maya/);
    const visitor = { ...cover("a"), cover: undefined };
    assert.doesNotMatch(sampleReply([visitor, cover("b")], model, 0), /orange/i);
  }
});

test("a sample plays without any network request and preserves formatting", async t => {
  const fetch = t.mock.method(globalThis, "fetch", () => { throw new Error("Network access"); });
  const message = "An example.\n\nOne more line.";
  const frames: string[] = [];
  await playSample(message, new AbortController().signal, frame => frames.push(frame), false);
  assert.ok(frames.length > 1);
  assert.ok(frames.every(frame => message.startsWith(frame)));
  assert.equal(frames.at(-1), message);
  assert.equal(fetch.mock.callCount(), 0);
});

test("reduced motion reveals the sample all at once", async () => {
  const frames: string[] = [];
  await playSample("A complete reply.", new AbortController().signal, frame => frames.push(frame), true);
  assert.deepEqual(frames, ["A complete reply."]);
});

test("Stop cancels both the initial pause and a running reveal", async () => {
  const frames: string[] = [];
  const before = new AbortController();
  const pending = playSample("Never visible", before.signal, frame => frames.push(frame), false);
  before.abort();
  await pending;
  assert.equal(frames.length, 0);
  const running = new AbortController();
  await playSample("One two three four five", running.signal, frame => {
    frames.push(frame);
    running.abort();
  }, false);
  await new Promise(resolve => setTimeout(resolve, 180));
  assert.deepEqual(frames, ["One two "]);
});

test("the experiment index and composer are isolated from the portfolio assistant", async () => {
  const { composerMode } = await import("@/components/portfolio/composer-mode");
  assert.equal(composerMode("/experiments"), "none");
  assert.equal(composerMode("/experiments/001"), "sample");
  assert.equal(composerMode("/experiments/002"), "none");
  assert.equal(composerMode("/"), "canvas");
  assert.equal(composerMode("/work"), "docked");
});

test("all three examples can be composed offline and without reading a visitor's files", t => {
  const fetch = t.mock.method(globalThis, "fetch", () => { throw new Error("Unexpected request"); });
  const { files } = example("covers");
  assert.equal(files.length, 2);
  assert.ok(files.every(item => item.kind === "image" && item.src.startsWith("data:image/svg+xml")));
  for (const choice of choices) {
    for (const kind of ["covers", "notes", "invite"] as const) {
      const message = example(kind);
      const text = sampleReply(message.files, choice, 0, message.prompt);
      assert.ok(text.length > 20);
      if (kind === "invite") assert.match(text, /May 8/);
      if (kind === "notes") assert.match(text, /□/);
      if (kind === "covers") assert.match(text, /orange/i);
    }
  }
  assert.equal(fetch.mock.callCount(), 0);
});

test("text file validation keeps the original content and explains invalid files", async () => {
  const { readAttachment, formatSize } = await import("@/app/experiments/media");
  const read = (name: string, data: string, type = "text/plain") =>
    readAttachment(new File([data], name, { type }), new AbortController().signal, () => {});
  const text = "Ångström\n\n✓";
  const file = await read("test.MD", text);
  assert.deepEqual(file, { kind: "text", name: "test.MD", text });
  await assert.rejects(read("test.txt", ""), /empty/);
  await assert.rejects(read("test.txt", "\u0000data"), /readable/);
  await assert.rejects(read("test.pdf", "data"), /plain text/);
  await assert.rejects(read("test.csv", "x".repeat(24001)), /24 KB/);
  await assert.rejects(read("test.mov", "x".repeat(30_000_001), "video/quicktime"), /30 MB/);
  assert.equal(formatSize(12_100_000), "12.1 MB");
});

test("cancelling attachment preparation stops before any reads", async () => {
  const { readAttachment } = await import("@/app/experiments/media");
  const controller = new AbortController();
  controller.abort();
  const attachment = new File(["one"], "test.txt");
  await assert.rejects(readAttachment(attachment, controller.signal, () => {}), { name: "AbortError" });
});

test("sample effort keeps the short answer useful and extends the default reply", () => {
  const reply = (level?: "low" | "medium" | "high" | "xhigh") =>
    sampleReply([cover("a")], "thinking", 0, "", level);
  assert.match(reply("low"), /Check fine detail/);
  assert.ok(reply("low").length < reply().length);
  assert.equal(reply("medium"), reply());
  assert.ok(reply("high").startsWith(reply()));
  assert.ok(reply("xhigh").length > reply("high").length);
});

test("model search combines words across fields and clears back to the active provider", () => {
  const a = { id: "a-1", name: "Fast", provider: "Studio" };
  const b = { id: "b-2", name: "Fast", provider: "Local", description: "Short answers" };
  assert.deepEqual(filterModels([a, b], "Studio", "  LOCAL  fast "), [b]);
  assert.deepEqual(filterModels([a, b], "Studio", "short b-2"), [b]);
  assert.deepEqual(filterModels([a, b], "Studio", "unknown"), []);
  assert.deepEqual(filterModels([a, b], "Studio", " "), [a]);
});

test("saved effort only overrides the model default while still supported", () => {
  const model = { id: "a", name: "Fast", reasoning: ["high", "low"], defaultReasoning: "low" } as const;
  assert.equal(modelEffort(model, "high"), "high");
  assert.equal(modelEffort(model, "xhigh"), "low");
  assert.equal(modelEffort({ ...model, reasoning: [] }, "high"), undefined);
  assert.equal(modelEffort({ ...model, reasoning: ["medium"] }), "medium");
});
