// A question asked away from the home page is carried there and sent once
// the home canvas mounts, so the view builds where it will be read.
let queued: { prompt: string; context: { id: string; title: string } | null } | null = null;

export const queueAsk = (prompt: string, context: { id: string; title: string } | null) => {
  queued = { prompt, context };
};
export const takeAsk = () => {
  const q = queued;
  queued = null;
  return q;
};
