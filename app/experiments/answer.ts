import type { Attachment, Model, Reasoning } from "@/lib/chat/shared";

// Only the built-in examples have authored critiques. A visitor’s files
// can be previewed, but never run through a model or an external service.
export function sampleReply(files: Attachment[], model: Model, index: number, prompt = "", effort?: Reasoning) {
  const text = script(files, model, index, prompt);
  if (effort === "low") {
    const [first, next] = text.split("\n\n");
    const body = next && !/[.!?]|\n/.test(first) ? next : first;
    return body.split("\n").slice(0, 2).join("\n");
  }
  if (effort !== "high" && effort !== "xhigh") return text;
  const extra = files.some(file => file.kind === "video") ? "Play it once with the sound off to check the pacing." :
    files.some(file => file.kind === "image") ? "Check the contrast in grayscale before sharing." :
    files.length ? "Give the team a single place to record any changes." :
    "Read the first sentence aloud and cut any words that slow it down.";
  return text + "\n\n" + extra + (effort === "xhigh" ? " Then ask a fresh reader what stood out first." : "");
}

function script(files: Attachment[], model: Model, index: number, prompt: string) {
  const [first, second] = files;
  if (files.length === 2 && first.kind === "image" && second.kind === "image" && first.cover && second.cover) {
    const orange = first.cover === "a" ? "first" : "second";
    const blue = first.cover === "b" ? "first" : "second";
    const choice = `I’d pick the ${orange} cover. The black oval on orange is easier to recognize at a glance.`;
    return {
      instant: choice + "\n\nOrange · Give the title more space above the oval.\nBlue · Thicken the white lines so they hold up at small sizes.",
      thinking: `I’d lead with the ${orange} cover for the thumbnail.\n\nOrange · Move the oval down a little to separate it from the title.\nBlue · Reduce the number of loops in the spiral.\n\nCheck both at 80 pixels wide before deciding.`,
      creative: `Use the orange cover for the shop and the blue one for a limited print run. The spiral on the ${blue} cover rewards a closer look.\n\nOrange · Let the oval run off the bottom edge.\nBlue · Try a single wide loop breaking out of the pattern.`,
    }[model];
  }
  if (files.length === 1 && first.kind === "text" && first.sample) {
    return {
      instant: "□ Maya · Send both covers for proofing by Thursday.\n□ Ren · Confirm two photo credits by Friday.\n□ Ren · Invite guests after proof approval.\n\nOpen · Paper stock and a projector.",
      thinking: "Maya\n□ Send both covers for proofing by Thursday.\n□ Approve the proof before invitations go out.\n\nRen\n□ Confirm the missing photo credits by Friday.\n□ Send invitations after approval.\n\nStill open · Choose paper stock and confirm the projector.",
      creative: "□ Maya · Request a proof on each paper stock by Thursday.\n□ Ren · Clear the two missing credits by Friday.\n□ Ren · Prepare invitations now and send after approval.\n\nOpen · Who can check the bookshop’s projector?",
    }[model];
  }
  if (files.length) {
    if (files.some(f => f.kind === "video")) return {
      instant: "A sample edit plan\n\nOpen on the result, cut back to the first step, then hold the last frame for a second so the change registers.",
      thinking: "A quick editing checklist\n\n□ Make the first frame readable without sound.\n□ Cut repeated actions.\n□ Leave time for the final title.",
      creative: "Try a loop. End on the same gesture the clip starts with, then trim a few frames from either side of the cut until the join disappears.",
    }[model];
    if (files.some(f => f.kind === "image")) return {
      instant: "A quick visual check\n\nTry three sizes. At full size, check the details. At phone width, check the crop. At thumbnail size, look for one clear focal point.",
      thinking: "Three checks before you publish\n\n□ Check fine detail at full size.\n□ Test a square crop.\n□ Make sure the subject is clear at thumbnail size.",
      creative: "Try printing two copies. Keep the original framing on one. Crop the other until only the most interesting detail remains. See which one draws you back.",
    }[model];
    return {
      instant: "A sample brief\n\nThe first issue goes to print on Thursday. Approve the proof and confirm a launch date with the bookshop.",
      thinking: "A sample action list\n\n□ Approve the print proof.\n□ Confirm a launch date with the bookshop.\n□ Send invitations to contributors.",
      creative: "An idea for the next draft\n\nStart with a scene from the print shop. Describe the moment the first sheet comes off the press, then introduce the people who made it.",
    }[model];
  }
  if (/\b(invit(?:e|ation)|launch party)\b/i.test(prompt)) {
    return {
      instant: "Join us at the bookshop on May 8 for the first issue of Form. Meet the artists, flip through the proofs and take home a copy.",
      thinking: "Form · Issue 01\nMay 8 at the bookshop\n\nJoin us for a short talk with the contributors, a closer look at the print proofs and first pick of the new issue.",
      creative: "Fresh ink, 350 copies, one night at the bookshop.\n\nOn May 8 we’re opening the first box of Form. Come find your favorite page.",
    }[model];
  }
  if (/^(?:hello|hi|hey|test|hello world)[.!?, ]*$/i.test(prompt)) {
    return {
      instant: "Hello! This is a sample conversation. Try the two covers to see how a visual comparison looks.",
      thinking: "Welcome! Here are three things to try.\n\n□ Attach an image.\n□ Switch the sample model.\n□ Open the chat in focus view.",
      creative: "Hi there. Imagine we’re putting together the first issue of a magazine. We have two covers, a page of studio notes and an invitation to write.",
    }[model];
  }
  const samples = {
    instant: [
      "The first issue of Form explores how a drawing changes on its way to print. Three artists share their sketches, rejected proofs and final pages.",
      "Try this as an opening line.\n\nWe printed 350 copies of a magazine about the things you notice when you slow down.",
      "A shorter version\n\nForm, issue one. An evening of print, process and conversation at the bookshop.",
    ],
    thinking: [
      "A simple plan for launch week\n\nMonday · Approve the print proof.\nWednesday · Send the guest list a reminder.\nFriday · Set up the display and test the projector.",
      "Give each decision one owner.\n\nMaya · Sign off on the cover.\nRen · Confirm the names and credits.\nTogether · Walk through the launch space.",
      "Three things to check before printing\n\nRead the smallest type on paper. Check the image credits. Fold a proof to see what disappears into the spine.",
    ],
    creative: [
      "What if the invitation were a bookmark?\n\nPrint the date on one side and a narrow crop of the cover on the other. Leave a stack inside the bookshop a week before launch.",
      "Turn the bookshop window into a contact sheet. Hang the rejected covers in order, then leave one empty space for the final issue.",
      "Give each contributor a blank page and one question. What did you notice on the way here? Bind their answers into a tiny second edition.",
    ],
  };
  return samples[model][index % samples[model].length];
}

// A single cancellable clock controls the pause and the word reveal.
export function playSample(text: string, signal: AbortSignal, render: (value: string) => void, reduced: boolean) {
  return new Promise<void>(resolve => {
    const words = text.match(/\S+\s*/gu) ?? [];
    let position = 0;
    let timer: ReturnType<typeof setTimeout>;
    function finish() {
      clearTimeout(timer);
      signal.removeEventListener("abort", finish);
      resolve();
    }
    function reveal() {
      position = reduced ? words.length : Math.min(position + 2, words.length);
      render(words.slice(0, position).join(""));
      if (signal.aborted || position === words.length) finish();
      else timer = setTimeout(reveal, words[position - 1].includes("\n") ? 165 : 84);
    }
    if (signal.aborted) return resolve();
    signal.addEventListener("abort", finish, { once: true });
    timer = setTimeout(reveal, reduced ? 220 : 540);
  });
}
