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
    title: "One button, two views",
    note: "Change the button and watch its React source update.",
    Piece: HonestUIPlay,
  },
  handwork: {
    title: "The session, replayed",
    note: "A replay of the terminal session. The full recording is below.",
    Piece: HandworkReplay,
  },
  swipz: {
    title: "Explore the preview",
    note: "Swipe sideways to explore five screens. Double-tap the photo for a heart.",
    Piece: SwipzDeck,
  },
  "clove-colors": {
    title: "From one color to a ramp",
    note: "Pick a base color to see how the text adapts across eleven shades.",
    Piece: CloveRamp,
  },
  tokenizer: {
    title: "Where words split",
    note: "Choose a sample to compare token boundaries or type your own text to inspect its bytes.",
    Piece: TokenizerBytes,
  },
  lovesans: {
    title: "Type specimen",
    note: "Edit the headline, then compare the same weight in the invoice below.",
    Piece: LoveSansSpecimen,
  },
};

