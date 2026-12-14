import type { Clip } from "@/lib/chat/shared";

function ready(video: HTMLVideoElement, event: "loadeddata" | "seeked", signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(fail, 8000);
    function clean() {
      clearTimeout(timer);
      signal.removeEventListener("abort", fail);
      video.removeEventListener(event, finish);
      video.removeEventListener("error", fail);
    }
    function finish() { clean(); resolve(); }
    function fail() {
      clean();
      reject(new Error("Couldn’t read this clip. Try a short MP4."));
    }
    signal.addEventListener("abort", fail, { once: true });
    video.addEventListener(event, finish);
    video.addEventListener("error", fail);
  });
}

export const frameCount = 6;

// Generate small navigation stills. The full clip only opens in the viewer.
export async function extractFrames(item: File, name: string, signal: AbortSignal, progress: (status: string) => void): Promise<Clip> {
  if (item.size > 30_000_000) throw new Error("Choose a clip up to 30 MB.");
  const url = URL.createObjectURL(item);
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";
  try {
    const loaded = ready(video, "loadeddata", signal);
    video.src = url;
    await loaded;
    const { duration, videoWidth, videoHeight } = video;
    if (!Number.isFinite(duration) || !videoWidth || !videoHeight || duration > 60 || duration < .5) {
      throw new Error("Choose a clip between half a second and one minute.");
    }
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 320 / Math.max(videoWidth, videoHeight));
    canvas.width = Math.max(1, Math.round(videoWidth * scale));
    canvas.height = Math.max(1, Math.round(videoHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Couldn’t preview this video.");
    const frames: Clip["frames"] = [];
    for (let i = 0; i < frameCount; i++) {
      signal.throwIfAborted();
      progress(`Preparing frame ${i + 1} of ${frameCount}…`);
      const time = duration * (i + .5) / frameCount;
      const seeked = ready(video, "seeked", signal);
      video.currentTime = time;
      await seeked;
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      frames.push({ time, src: canvas.toDataURL("image/jpeg", .84) });
    }
    return { kind: "video", name, width: videoWidth, height: videoHeight, duration, frames, original: item };
  } finally {
    video.removeAttribute("src");
    video.load();
    URL.revokeObjectURL(url);
  }
}
