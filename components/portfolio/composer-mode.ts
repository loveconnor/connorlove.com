// Experiments have their own controls. The portfolio composer must never
// pick up a draft from an experiment, including during client navigation.
export function composerMode(path: string) {
  if (path === "/experiments/001") return "sample";
  if (path === "/experiments" || path.startsWith("/experiments/") || path === "/contact") return "none";
  if (path === "/" || path.startsWith("/s/")) return "canvas";
  return "docked";
}
