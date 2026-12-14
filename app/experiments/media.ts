import { maxImageBytes, textLimit, type Attachment, type Photo } from "@/lib/chat/shared";
import { extractFrames } from "./frames";

export const imageTypes = "image/jpeg,image/png,image/webp";
export const videoTypes = "video/mp4,video/quicktime,video/webm";
export const documentTypes = ".txt,.md,.json,.csv";

export function formatSize(bytes: number) {
  if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(1)} MB`;
  return bytes < 1000 ? `${bytes} B` : `${(bytes / 1000).toFixed(bytes < 10000 ? 1 : 0)} KB`;
}

// Only the thumbnail is resized. Retain the file for a full-resolution
// local preview, without keeping the original image decoded between views.
async function readImage(item: File, name: string, signal: AbortSignal): Promise<Photo> {
  const image = new Image();
  const url = URL.createObjectURL(item);
  try {
    image.src = url;
    await image.decode();
    signal.throwIfAborted();
    const { naturalWidth: width, naturalHeight: height } = image;
    if (!width || !height) throw new Error();
    const scale = Math.min(1, 384 / Math.max(width, height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error();
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return { kind: "image", name, src: canvas.toDataURL("image/webp", .9), width, height, original: item };
  } catch {
    throw new Error("Try another JPG, PNG or WebP image.");
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function readAttachment(item: File, signal: AbortSignal, progress: (status: string) => void): Promise<Attachment> {
  signal.throwIfAborted();
  const name = item.name.replace(/[\r\n]/g, " ").slice(-255);
  if (!item.size) throw new Error("This file is empty.");
  if (videoTypes.split(",").includes(item.type)) {
    return extractFrames(item, name, signal, progress);
  }
  if (imageTypes.split(",").includes(item.type)) {
    if (item.size > maxImageBytes) throw new Error("Choose an image up to 12 MB.");
    return readImage(item, name, signal);
  }
  if (!/\.(md|txt|csv|json)$/i.test(name)) throw new Error("Try an image, a short clip or a plain text file.");
  if (item.size > textLimit) throw new Error("Choose a text document up to 24 KB.");
  const text = await item.text();
  if (!text.trim() || text.includes("\0")) throw new Error("Choose a readable text document.");
  return { kind: "text", name, text };
}
