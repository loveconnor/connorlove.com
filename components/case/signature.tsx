import type { ComponentType } from "react";
import { HonestUIPlay } from "./honestui";
import { HandworkReplay } from "./handwork";
import { SwipzDeck } from "./swipz";
import { CloveRamp } from "./clove";
import { TokenizerBytes } from "./tokenizer";
import { LoveSansSpecimen } from "./lovesans";

// One hands-on moment per case study, built from what the project does.
export const SIGNATURES: Record<string, { title: string; note: string; Piece: ComponentType }> = {
  honestui: {
    title: "Change it, and the code changes with it",
    note: "HonestUI’s real Button. Toggle it the way the library’s demo does; beside it is the source you would own.",
    Piece: HonestUIPlay,
  },
  handwork: {
    title: "The session, replayed",
    note: "Summarized from the recorded session in the film, which shows real output from Handwork CLI 0.1.8.",
    Piece: HandworkReplay,
  },
  swipz: {
    title: "One screen at a time",
    note: "The app’s own screens. Swipe them the way Swipz works.",
    Piece: SwipzDeck,
  },
  "clove-colors": {
    title: "From one color to a ramp",
    note: "Pick a color. Each step is checked for readable text.",
    Piece: CloveRamp,
  },
  tokenizer: {
    title: "Text, all the way down to bytes",
    note: "Type anything. Every character becomes bytes, and the bytes come back as the same text.",
    Piece: TokenizerBytes,
  },
  lovesans: {
    title: "Set in LoveSans",
    note: "The typeface itself, in all five weights. Click the sentence to type your own.",
    Piece: LoveSansSpecimen,
  },
};

