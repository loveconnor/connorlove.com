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
    note: "Follow a forecast bug from failing tests to a verified fix. This replay summarizes the recording below.",
    Piece: HandworkReplay,
  },
  swipz: {
    title: "One screen at a time",
    note: "Swipe through the app I built with two co-founders for a 40-restaurant pilot in Kent.",
    Piece: SwipzDeck,
  },
  "clove-colors": {
    title: "From one color to a ramp",
    note: "Pick a color. Each step is checked for readable text.",
    Piece: CloveRamp,
  },
  tokenizer: {
    title: "Where words split",
    note: "Choose an example to compare token boundaries or type to inspect the underlying bytes.",
    Piece: TokenizerBytes,
  },
  lovesans: {
    title: "Set in LoveSans",
    note: "Edit the headline. Compare the same weight at reading size below.",
    Piece: LoveSansSpecimen,
  },
};

