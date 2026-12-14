// Each proof follows the corresponding drawing in the Ternive process book.
export const terniveStudies = [
  {
    proof: "construction",
    title: "Round and straight",
    paragraphs: [
      "At 9 pt, the n and o each take up 580 units of a 1,000-unit em. I drew the stem of the n 80 units wide, then took eight units off that measurement for the top and bottom of the o. The curve looked heavy when the strokes measured the same.",
      "The red lines mark the baseline and the height of a lowercase x. The o crosses each line by 12 units. That extra height, called overshoot, makes its rounded top look level with the flat top of the n.",
    ],
  },
  {
    proof: "anatomy",
    title: "Two ways to build a second storey",
    paragraphs: [
      "Follow the top of the a around to the right. The turn is quite short, which leaves a broad bowl underneath. I let the right stem flare a little as it reaches the baseline.",
      "In the g, I shifted the lower loop slightly to the right. The narrow stroke between the two loops gave me room to add weight while keeping both enclosed spaces open.",
    ],
  },
  {
    proof: "join",
    title: "The shelf in the m",
    paragraphs: [
      "My first drawing of the m took the middle stem all the way up to the x-height. Where the two curves met, a little flat shelf appeared.",
      "I lowered the join until one arch flowed into the next. I use “minimum” because the repeated stems make a break in the rhythm easy to spot.",
    ],
  },
  {
    proof: "terminals",
    title: "Three ways to end a stroke",
    paragraphs: [
      "In “turn,” the r has to leave space for the upright stroke of the n. I cut the r vertically just past the top of its curve. The t has the opposite problem at its foot. A short upward turn keeps it inside the width of the letter.",
      "The y has the space below the baseline to itself. I carried the diagonal down and flattened the curve as it swept back to the left.",
    ],
  },
  {
    proof: "kerning",
    title: "The space under the T",
    paragraphs: [
      "The first two letters of my own typeface’s name needed a correction. The crossbar of the T holds the e away from the stem, leaving a pocket of white. At the 9 pt setting in Regular, I moved the e 69 units to the left.",
      "Switch kerning off and on. Keep your eye on the first gap, then read the whole word.",
    ],
  },
  {
    proof: "optical",
    title: "One word at two sizes",
    paragraphs: [
      "Small type needs enough space to keep adjacent strokes separate. Enlarging that same drawing for a headline made the letters feel too far apart. I drew a second set of proportions for display sizes.",
      "From 9 to 72 pt, the x-height drops from 540 to 528 units. The vertical stem narrows from 80 to 76 and the horizontal stroke from 72 to 66. Here the type stays at one screen size so you can see the drawing change.",
    ],
  },
  {
    proof: "weight",
    title: "From Light to Black",
    paragraphs: [
      "I drew four weights at each of three optical sizes, 9, 12 and 72 pt. The variable font fills in the steps between those drawings. I picked seven positions to name, so a designer can choose a familiar weight or dial in a value between two of them.",
      "Follow the a in “place” down the page. As the stem thickens, watch how much white space survives inside the bowl.",
    ],
  },
  {
    proof: "italic",
    title: "A change of pace",
    paragraphs: [
      "The italic leans ten degrees. The bigger change is inside the letters. I took the upper storey off the a, opened the lower loop of the g into a hook and extended the f below the baseline.",
      "Look for the hook in “passing” and again in “thought.” Then compare the upright and italic f to see how far the stroke descends.",
    ],
  },
  {
    proof: "figures",
    title: "A column that holds still",
    paragraphs: [
      "A run of ones takes up much less room than a run of eights in the default figures. That feels natural in a sentence. In a balance sheet, I want the decimal points to stay put when a value changes.",
      "I gave every tabular digit a width of 600 units across both axes. Change the weight and compare the right edges of the two columns.",
    ],
  },
  {
    proof: "mono",
    title: "Ternive Mono",
    paragraphs: [
      "In Ternive Mono, I gave every spacing character the same 600 units as the tabular figures. A period gets as much room as a capital W.",
      "In code, a single character can change what a line does. I put a slash through the zero and curved the foot of the lowercase l. Compare O with 0 and l with 1 in the sample below.",
    ],
  },
  {
    proof: "working",
    title: "Back to working size",
    paragraphs: [
      "I put a short passage next to an account balance. In the passage, I’m looking at how the spaces carry my eye across a line and how the accents in Zürich sit beneath the line above. In the account, I’m scanning down the amounts for a change of sign.",
      "I can find the n and o from my first proof in “morning” and “edition.” Here I can judge the space they take up in a line that someone might actually read.",
    ],
  },
  {
    proof: "characters",
    title: "Beyond the first alphabet",
    paragraphs: [
      "Each variable font contains 527 glyphs for 470 encoded characters. The extra drawings include alternate letters, ligatures and figures. I use words like Ångström and Dvořák to check where marks sit above different shapes.",
      "This is version 0.900. I’ve checked shaping at 110 combinations of weight, optical size and style. The next step is to have native readers judge the spacing and accents in their own languages.",
    ],
  },
] as const satisfies { proof: string; title: string; paragraphs: string[] }[];

export type TerniveProof = (typeof terniveStudies)[number]["proof"];
