// The published content registry. Everything the site can say about Connor
// lives here, with its source. The composition model selects IDs from this
// file; it never writes facts of its own. Add a fact only when it is backed by
// a published page or the project itself, and bump CONTENT_VERSION.

import { terniveStudies } from "./ternive";
import CONNOR_MD from "./connor.md";
import { parseConnorMd } from "./connor-md";

export const CONTENT_VERSION = "2026-12-12.2";

export const SITE_URL = "https://www.connorlove.com";

export type Source = { label: string; href: string };

export type FactKind =
  | "purpose"
  | "role"
  | "technology"
  | "interaction"
  | "decision"
  | "status"
  | "evidence"
  | "limitation"
  | "profile";

/** The four approved comparison axes. A fact can fill at most one. */
export type Axis = "purpose" | "role" | "technology" | "interaction";
export const AXES: Axis[] = ["purpose", "role", "technology", "interaction"];
export const AXIS_LABEL: Record<Axis, string> = {
  purpose: "Purpose",
  role: "Connor's role",
  technology: "Technology",
  interaction: "Interaction",
};

export type Fact = {
  id: string;
  /** Owning project, or "profile" for facts about Connor himself. */
  projectId: string;
  kind: FactKind;
  /** Short label shown beside the text, such as "Role". */
  label: string;
  displayText: string;
  axis?: Axis;
  source: Source;
  additionalSources?: Source[];
};

export type Media = {
  id: string;
  projectId: string;
  kind: "image" | "video";
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  /** Video only: a still shown before playback. */
  poster?: string;
  /** Video only: running time, shown on the play button, e.g. "0:28". */
  duration?: string;
  /** Video only: what happens in the recording, as text. */
  transcript?: string[];
  /** A tighter crop for phones, so interface text stays legible. */
  mobile?: { src: string; width: number; height: number };
  /** Rough focal point for object-position when cropped. */
  focus?: string;
};

export type Project = {
  id: string;
  title: string;
  year: string;
  kind: string;
  summary: string;
  caseLead: string;
  role: string;
  status: string;
  stack: string[];
  links: Source[];
  coverId: string;
  /** Opening media when the case study leads with something other than the cover. */
  caseLeadId?: string;
  /** Media shown on the full case study, in order. */
  gallery: string[];
  intro: string[];
  decision: { title: string; body: string };
  sections: { title: string; paragraphs: string[] }[];
  core: boolean;
  published: boolean;
};

const TITLES: Record<string, string> = {
  honestui: "HonestUI",
  handwork: "Handwork",
  swipz: "Swipz",
  "clove-colors": "Clove Colors",
  tokenizer: "Tokenizer",
  ternive: "Ternive",
};
const page = (slug: string): Source => ({
  label: `${TITLES[slug]} case study`,
  href: `/projects/${slug}`,
});

// ─── Projects ────────────────────────────────────────────────────────────

export const projects: Project[] = [
  {
    id: "honestui",
    title: "HonestUI",
    year: "2026",
    kind: "React component library",
    summary: "A source-first React component library with good defaults and no lock-in.",
    caseLead: "I built a React library that gives developers the source for every control. The question field, buttons and dialogs on this site use it.",
    role: "Design, engineering, and documentation",
    status: "Public and MIT licensed",
    stack: ["React 19", "Base UI", "Tailwind CSS v4", "Apache ECharts", "CLI and MCP server"],
    links: [
      { label: "honestui.com", href: "https://honestui.com" },
      { label: "Source on GitHub", href: "https://github.com/honestui/honestui" },
    ],
    coverId: "honestui.cover",
    gallery: ["honestui.theme", "honestui.docs-shaders", "honestui.docs-calendar", "honestui.landing-recording"],
    intro: [
      "I wanted developers to own the code behind every control.",
      "Change the corner radius and the React source changes beside it. After installation, you can make that edit in your own project. The question field on this site is one example.",
    ],
    decision: {
      title: "The source goes to the developer",
      body: "When you install a button, its source becomes yours to edit. A list of props can tell you how to change its color. It can’t tell you which keyboard behavior to preserve when you rewrite it. I put the states, accessibility guidance and examples beside the source so those decisions travel with the code.",
    },
    sections: [
      {
        title: "What it covers",
        paragraphs: [
          "UI components install through the HonestUI CLI or by copying them by hand. Eight collections run from everyday primitives to more involved controls (forms, dialogs, menus, tables, calendars, color picking, and kanban lists) and are made to work together. Semantic CSS tokens carry themes: pick an accent, neutral, density, and radius, and every component follows.",
          "Charts are composable React components built on Apache ECharts and imported from honestui/charts: area, bar, line, pie, scatter, and heatmap, with tooltips, legends, dots, and brushes.",
        ],
      },
      {
        title: "Beyond components",
        paragraphs: [
          "The site includes 11 complete example apps showing how the components work together. The package also ships thousands of icons, logos, and vectors, plus optional shader effects such as Dither Wave. For AI tools there is an MCP server, a REST API, Markdown documentation, and llms.txt, so an agent can read the same documentation a person does.",
        ],
      },
    ],
    core: true,
    published: true,
  },
  {
    id: "handwork",
    title: "Handwork",
    year: "2026",
    kind: "AI coding agent",
    summary: "An AI coding agent for the terminal, desktop, and phone, with its runtime written in Zig.",
    caseLead: "I wrote the agent runtime and terminal interface in Zig. Here Handwork fixes two forecast bugs and passes all three tests.",
    role: "Design and engineering, including the Zig agent runtime and terminal interface",
    status: "Released on npm, with desktop builds for macOS and Windows",
    stack: ["Zig", "Terminal UI", "Desktop app", "JavaScript SDK", "Cloud models or local Ollama"],
    links: [
      { label: "handwork.sh", href: "https://handwork.sh" },
      { label: "Source on GitHub", href: "https://github.com/loveconnor/handwork" },
    ],
    coverId: "handwork.desktop-review",
    caseLeadId: "handwork.task-recording",
    gallery: ["handwork.landing", "handwork.desktop-review", "handwork.phone-session", "handwork.phone-diff", "handwork.desktop-start"],
    intro: [
      "The forecast bug had two causes. The code started each day’s high and low at zero and grouped readings by UTC.",
      "Handwork read the tests, changed the starting values to actual readings and grouped them in the requested time zone. The recording below shows the terminal run and sample conversations on desktop and phone.",
    ],
    decision: {
      title: "Publish the failures too",
      body: "The recording shows a passing test run. How often does that happen? I published five attempts at each of four tasks for Handwork, OpenCode, Codex, Claude Code and Freehand. You can inspect the failures alongside the successes. Four tasks are too few to claim an overall winner.",
    },
    sections: [
      {
        title: "How it works",
        paragraphs: [
          "A native agent loop connects a language model to the project. The model can read files, search code, make targeted edits, run commands and tests, and report what changed.",
          "Handwork works with cloud model providers or a local Ollama server, saves and resumes conversations, delegates bounded tasks to subagents, and applies permission rules before tool actions.",
        ],
      },
      {
        title: "Beyond the terminal",
        paragraphs: [
          "The desktop app puts the conversation beside the code changes, so you review the diff and decide what stays before you commit. It adds projects, attachments, and offline voice dictation. Pair a phone to follow a session and read its changes away from your desk. A JavaScript SDK lets other applications embed the agent with their own interface, tools, or authentication.",
        ],
      },
    ],
    core: true,
    published: true,
  },
  {
    id: "swipz",
    title: "Swipz",
    year: "2026",
    kind: "Restaurant discovery app",
    summary: "An app that helps people decide where to eat, one nearby restaurant at a time.",
    caseLead: "For our pilot in Kent, we helped diners choose from 40 local restaurants by showing one place at a time.",
    role: "Co-founder; leads the technology: the iOS app, web app, backend, and restaurant catalog",
    status: "Pilot for Kent State students; the iPhone app is in TestFlight",
    stack: ["Expo and React", "Node and Express", "Postgres", "Founder dashboard"],
    links: [{ label: "getswipz.com", href: "https://getswipz.com" }],
    coverId: "swipz.cover",
    gallery: ["swipz.phone-details", "swipz.gestures", "swipz.phone-liked", "swipz.table", "swipz.team"],
    intro: [
      "A photo and a happy-hour deal give diners a reason to stop swiping. The menu, hours and directions are one gesture away.",
      "I co-founded Swipz with two partners. I lead development of the iOS app, web app, backend and restaurant catalog.",
    ],
    decision: {
      title: "One restaurant at a time",
      body: "A list asks you to compare every option at once. We put one restaurant on the screen and gave each decision a gesture. Swipe to move on, double-tap to save, or swipe up for the menu, hours, happy hours and directions. The flow ends there. Ordering and payment stay with the restaurant.",
    },
    sections: [
      {
        title: "The catalog",
        paragraphs: [
          "A swipe is only useful if the restaurant is actually open. We reviewed the price tier, hours and description for each place. Our dashboard lets the team keep those details current.",
        ],
      },
      {
        title: "Where it stands",
        paragraphs: [
          "Swipz is in an early pilot for Kent State students with an @kent.edu email. The iPhone app is available as a TestFlight build, and there is a waitlist for broader access.",
        ],
      },
    ],
    core: true,
    published: true,
  },
  {
    id: "clove-colors",
    title: "Clove Colors",
    year: "2026",
    kind: "Color system workbench",
    summary: "A free workbench that turns a palette into ramps, themes, contrast reports, and tokens.",
    caseLead: "I built a color workbench with 24 starting palettes. Designers can check contrast and export tokens without an account.",
    role: "Design and engineering",
    status: "Free, no account; palettes stay in the browser",
    stack: ["CSS, Tailwind, and token exports", "WCAG contrast checks", "Read-only MCP tools"],
    links: [
      { label: "colors.connorlove.com", href: "https://colors.connorlove.com" },
      { label: "Source on GitHub", href: "https://github.com/loveconnor/clove-colors" },
    ],
    coverId: "clove-colors.builder",
    gallery: ["clove-colors.system", "clove-colors.library", "clove-colors.visualizer"],
    intro: [
      "A swatch alone can’t tell you whether a label will be easy to read.",
      "I built the contrast check around pairs of colors. Pick a foreground and background to see their ratio, then try a neighboring shade in the ramp. The preview above shows how the text color changes as the background gets darker.",
    ],
    decision: {
      title: "No accounts, no database",
      body: "You can start with any of 24 palettes and save your changes in the browser. To move a palette to another device or hand it to a developer, export CSS, Tailwind, design-token JSON or plain JSON. The file is the handoff.",
    },
    sections: [
      {
        title: "Seeing it applied",
        paragraphs: [
          "A visualizer applies the palette to sample marketing, dashboard, and mobile screens, so a color system is judged on an interface rather than a swatch strip.",
        ],
      },
    ],
    core: false,
    published: true,
  },
  {
    id: "tokenizer",
    title: "Tokenizer",
    year: "2026",
    kind: "Tokenizer research",
    summary: "A byte-lossless Unigram tokenizer, compared in the browser with nine established baselines.",
    caseLead: "I compared my tokenizer with nine others on a reproducible benchmark of 2,116 records.",
    role: "Research, design, and engineering",
    status: "Live, with a reproducible 2,116-record benchmark",
    stack: ["Unigram tokenizer", "Browser worker", "Reproducible benchmark"],
    links: [
      { label: "tokenizer.connorlove.com", href: "https://tokenizer.connorlove.com" },
      { label: "Source on GitHub", href: "https://github.com/loveconnor/tokenizer" },
    ],
    coverId: "tokenizer.compare",
    gallery: ["tokenizer.multilingual", "tokenizer.benchmark"],
    intro: [
      "My tokenizer reads “unbelievable” as one token. Google’s splits it into three.",
      "Try “Привет” above and the order reverses. Mine uses two tokens and Google’s uses one. That’s why I show the boundaries alongside the totals. The full comparison runs in a browser worker, so your text stays on your device.",
    ],
    decision: {
      title: "Keep the claim narrow",
      body: "A tokenizer can split a sentence into fewer pieces. Does that make a model cheaper to train? The benchmark measures compression, coverage, robustness and throughput. Answering the training question would require evidence beyond those measurements.",
    },
    sections: [
      {
        title: "The benchmark",
        paragraphs: [
          "A separate benchmark uses 2,116 fixed records to compare compression, multilingual coverage, robustness, and throughput. The repository includes the source revisions, licenses, hashes, and scripts needed to reproduce the results.",
        ],
      },
    ],
    core: false,
    published: true,
  },
  {
    id: "ternive",
    title: "Ternive",
    year: "2026",
    kind: "Typeface",
    summary: "A variable sans serif for interfaces, reading and display, paired with Ternive Mono for code.",
    caseLead: "I drew Ternive for everything from invoice figures to headlines. You’re reading it here. I drew Ternive Mono for code.",
    role: "Type design and engineering",
    status: "Design proof · 0.900",
    stack: ["Light", "Regular", "Medium", "Semibold", "Bold", "ExtraBold", "Black"],
    links: [],
    coverId: "ternive.cover",
    gallery: ["ternive.italic", "ternive.optical-size"],
    intro: [
      "I wanted a typeface that could carry a headline and still read clearly in a small menu.",
      "I drew the upright and italic separately, each with two controls. Weight changes the thickness of the strokes. Optical size adjusts the proportions and spacing for the size at which you read them.",
    ],
    decision: {
      title: "A word before an alphabet",
      body: "I started with “noon.” There are three gaps to judge. In the middle, two curves face each other. On either side, a curve faces a straight stem. I wanted all three gaps to feel equally wide. Those two letters gave me a way to judge every letter that followed.",
    },
    sections: terniveStudies,
    core: false,
    published: true,
  },
];

// ─── Media ───────────────────────────────────────────────────────────────

const img = (
  id: string,
  src: string,
  alt: string,
  caption: string,
  width = 1280,
  height = 720,
  extra: Partial<Media> = {},
): Media => ({
  id,
  projectId: id.split(".")[0],
  kind: "image",
  src,
  width,
  height,
  alt,
  caption,
  ...extra,
});

export const media: Media[] = [
  img(
    "honestui.cover",
    "/work/honestui/hero.webp",
    "HonestUI landing page: the headline “Good interfaces. Honest code.”, with a working switch in place of the first o, the install command, and a live example app below",
    "The landing page: open-source components you add with one command.",
    1600,
    900,
    { focus: "30% 40%" },
  ),
  {
    id: "honestui.landing-recording",
    projectId: "honestui",
    kind: "video",
    src: "/media/honestui.mp4",
    width: 1440,
    height: 810,
    poster: "/media/honestui-poster.webp",
    duration: "0:28",
    alt: "Screen recording of the HonestUI landing page, from the hero through example apps, theming, components, and search",
    caption: "A walk through the HonestUI landing page, recorded from the live site.",
    transcript: [
      "The hero: “Good interfaces. Honest code.”, with a working switch in the headline and the install command.",
      "Complete example apps built with HonestUI, with the source of each beside it.",
      "A button is customized with toggles (round the corners, make it taller, bolder label) while its source updates alongside.",
      "Theming: the accent changes from blue to orange, and the sign-up form, chart, and members list follow.",
      "“From one button to a whole product”: an invite form grows into a full members screen.",
      "Documentation search finds the Dither Wave shader, and the recording ends on honestui.com and the init command.",
    ],
    mobile: { src: "/work/mobile/honestui-recording.webp", width: 800, height: 800 },
  },
  img(
    "honestui.theme",
    "/work/honestui/theme.webp",
    "Theme controls for accent, neutral, density, radius, and dark mode above a sign-up form, a line chart, and a members list that follow the settings",
    "Pick an accent, neutral, density, and radius, and every component follows.",
    1600,
    900,
  ),
  img(
    "honestui.docs-shaders",
    "/work/honestui/docs-shaders.webp",
    "Documentation page for the Dither Wave shader, with a live preview of a blue band breaking into dots, beside the shader list and page outline",
    "Shader documentation: Dither Wave, with a live preview beside its code.",
    1600,
    900,
  ),
  img(
    "honestui.docs-calendar",
    "/work/honestui/docs-calendar-dark.webp",
    "Calendar documentation in dark mode, with a November month grid preview and sections for date fields, ranges, unavailable dates, and accessibility",
    "Calendar documentation in dark mode, from overview to accessibility.",
    1600,
    900,
  ),
  img(
    "handwork.landing",
    "/work/handwork/landing.webp",
    "Handwork’s blue landing page with a checkmark in the headline “The coding agent that does the handwork.”",
    "The Handwork homepage with the desktop download and terminal install command.",
    2304,
    1200,
  ),
  {
    id: "handwork.task-recording",
    projectId: "handwork",
    kind: "video",
    src: "/media/handwork.mp4",
    width: 1600,
    height: 1080,
    poster: "/media/handwork-poster.webp",
    duration: "0:28",
    alt: "Handwork in its three apps: the terminal fixing failing forecast tests, the desktop app with the conversation beside the diff, and the phone app following the session",
    caption: "Handwork in the terminal, desktop, and phone, sped up. The terminal scene is real CLI output; the desktop and phone scenes show sample conversations.",
    transcript: [
      "Terminal: Handwork is asked, “The forecast tests are failing. Find the cause, fix it in src/forecast.js, and run the tests.”",
      "It reads the code and tests, runs the suite, and finds the cause: highs and lows start at zero, and dates are grouped in UTC instead of the requested time zone.",
      "It edits src/forecast.js and reruns the tests until all three pass. This scene is real output from Handwork CLI 0.1.8.",
      "Desktop: the same fix as a conversation, with the Changes panel showing the diff for src/forecast.js, ready to stage and commit.",
      "Phone: a session adding a five-day forecast, then the diff for the change, read from the phone.",
      "It ends on all three apps together: “Wherever you work. One coding agent for your terminal, desktop, and phone.”",
    ],
    mobile: { src: "/work/mobile/handwork-recording.webp", width: 800, height: 800 },
  },
  img(
    "handwork.desktop-review",
    "/work/handwork/desktop-review.webp",
    "Handwork desktop app with the conversation beside the Changes panel showing the diff for src/forecast.js",
    "The desktop app: the conversation and the diff side by side. Review, then commit.",
    1400,
    941,
  ),
  img(
    "handwork.desktop-start",
    "/work/handwork/desktop-start.webp",
    "Handwork desktop app start screen asking “What are we making?”, with projects and recent sessions listed beside it",
    "Open a folder, describe the task, and pick up where you left off.",
    1400,
    897,
  ),
  img(
    "handwork.phone-session",
    "/work/handwork/phone-session.webp",
    "Handwork phone app showing a session that adds a five-day forecast",
    "Following a session from the phone.",
    560,
    1218,
  ),
  img(
    "handwork.phone-diff",
    "/work/handwork/phone-diff.webp",
    "Handwork phone app showing the diff for the forecast change",
    "The same diff, read on the phone.",
    560,
    1218,
  ),
  img(
    "swipz.cover",
    "/work/swipz/landing-hero.webp",
    "Swipz landing page: “Still deciding? Your night together is getting shorter.” beside the app open on The River Merchant in Kent, Ohio",
    "The landing page for the Kent pilot.",
    1600,
    900,
    { mobile: { src: "/work/swipz/phone-02-details.webp", width: 820, height: 1757 } },
  ),
  img(
    "swipz.gestures",
    "/work/swipz/landing-how.webp",
    "Swipz landing page step 02, “Wait. This looks good.”, beside a heart drawn in blue scan lines",
    "How it works, step two: a double-tap saves the place to your Liked list.",
    1600,
    900,
  ),
  img(
    "swipz.phone-details",
    "/work/swipz/phone-02-details.webp",
    "Swipz on iPhone: a restaurant’s details with price, distance, directions, hours, and a happy-hour deal",
    "Swipe up for the details: hours, deals, and directions.",
    820,
    1757,
  ),
  img(
    "swipz.phone-liked",
    "/work/swipz/phone-03-liked.webp",
    "Swipz on iPhone: the Liked list of saved restaurants",
    "Double-tap saves a place to the Liked list.",
    820,
    1757,
  ),
  img(
    "swipz.phone-happy-hour",
    "/work/swipz/phone-01-happy-hour.webp",
    "Swipz on iPhone: a restaurant card with a happy-hour badge",
    "One nearby restaurant at a time, with photos, price, and distance.",
    820,
    1757,
  ),
  img(
    "swipz.table",
    "/work/swipz/landing-table.webp",
    "Swipz section “Less time deciding, more time at the table” over a curved strip of photos of friends sharing meals",
    "The landing page leads with people at the table rather than the app.",
    1600,
    900,
  ),
  img(
    "swipz.team",
    "/work/swipz/landing-team.webp",
    "Swipz team section: a photo of the three co-founders, with Faizan on business, Connor on technology, and Ayman on marketing",
    "Three co-founders, one problem seen from three sides.",
    1600,
    900,
  ),
  img(
    "clove-colors.system",
    "/work/clove-colors/system.webp",
    "Clove Colors showing primary, secondary, accent and neutral colors above eight coordinated color ramps",
    "Four color roles and the eight ramps they generate.",
    2880,
    1800,
  ),
  img("clove-colors.builder", "/work/clove-colors/generator.webp", "Clove Colors palette generator with five swatches, each showing a hex code, RGB values and a lock", "The palette generator.", 2560, 1600),
  img("clove-colors.library", "/work/clove-colors/themes.webp", "Clove Colors theme library with website, dashboard and app previews", "Color themes shown on sample interfaces.", 2560, 1436),
  img("clove-colors.visualizer", "/work/clove-colors/visualizer.webp", "Clove Colors palette visualizer showing the Offset studio website in light mode", "The palette applied to a sample studio website.", 2560, 1720),
  img("tokenizer.compare", "/work/tokenizer/prose.webp", "Connor’s Tokenizer highlights 30 tokens in the prose example with tokenizer details expanded", "The prose example and the model behind its 30 tokens.", 2280, 1774),
  img("tokenizer.multilingual", "/work/tokenizer/multilingual.webp", "Google and Connor’s Tokenizer split the same multilingual sample into different groups", "Two ways to split the same multilingual text.", 2280, 1640),
  img("tokenizer.benchmark", "/work/tokenizer/corpus.webp", "Benchmark corpus summary and token counts across 2,116 records", "Token counts across the fixed benchmark suite.", 2280, 1700),
  // Keep the original media IDs so saved views resolve to the new specimens.
  img("ternive.cover", "/work/ternive/cover.webp", "Ternive in white on the black cover of the design book", "Ternive, a contemporary grotesque.", 2160, 1512),
  img("ternive.construction", "/work/ternive/construction.webp", "Outlines of o and n on a grid. The o extends above and below the red guides.", "Regular at 9 pt. Both letters advance 580 units.", 2400, 1000),
  img("ternive.anatomy", "/work/ternive/anatomy.webp", "The hood and counter of a, and the ear, link and lower loop of g.", "Upright a and g.", 2400, 1080),
  img("ternive.join", "/work/ternive/join.webp", "A flat shelf at the top of the original middle stem beside the lowered join in the revised m.", "The original and revised joins, with minimum set in two weights.", 2400, 1044),
  img("ternive.terminals", "/work/ternive/terminals.webp", "Red points along the shoulder of r, the rising foot of t and the curved tail of y.", "Control points at the ends of three strokes.", 2400, 900),
  img("ternive.italic", "/work/ternive/italic.webp", "Two-storey upright a and g beside their single-storey italics", "The upright and italic drawings of a and g.", 2160, 1512),
  img("ternive.optical-size", "/work/ternive/optical-size.webp", "The word motion at optical sizes 9 and 72, enlarged for comparison", "Tighter spacing at display sizes.", 2160, 1512),
];

// ─── Facts ───────────────────────────────────────────────────────────────

const HONEST = page("honestui");
const HAND = page("handwork");
const SWIPZ = page("swipz");

export const facts: Fact[] = [
  // HonestUI
  { id: "honestui.tradeoff", projectId: "honestui", kind: "decision", label: "The tradeoff", displayText: "HonestUI gives developers the source of each component. They can change any detail, but they also take responsibility for preserving keyboard behavior when they edit it.", source: page("honestui") },
  { id: "honestui.purpose", projectId: "honestui", kind: "purpose", axis: "purpose", label: "Purpose", displayText: "A React component library with good defaults and no lock-in.", source: HONEST },
  { id: "honestui.ownership", projectId: "honestui", kind: "interaction", axis: "interaction", label: "How it’s used", displayText: "Developers copy components into their project and edit the source directly. Charts, icons, and effects are imported only when needed.", source: HONEST },
  { id: "honestui.role", projectId: "honestui", kind: "role", axis: "role", label: "Role", displayText: "Connor designed and built the library and wrote its documentation.", source: HONEST },
  { id: "honestui.docs", projectId: "honestui", kind: "decision", label: "Documentation that covers everything", displayText: "Each documentation page covers the whole component: what it is for, how it behaves, its states, accessibility, installation, examples, and source.", source: HONEST },
  { id: "honestui.stack", projectId: "honestui", kind: "technology", axis: "technology", label: "Technology", displayText: "React 19, Base UI, and Tailwind CSS v4, with theming handled by semantic CSS tokens.", source: HONEST },
  { id: "honestui.range", projectId: "honestui", kind: "evidence", label: "Range", displayText: "The collection runs from everyday primitives to forms, dialogs, menus, tables, color picking, and kanban lists.", source: HONEST },
  { id: "honestui.charts", projectId: "honestui", kind: "technology", label: "Charts", displayText: "Composable chart components on Apache ECharts: area, bar, line, pie, scatter, and heatmap, with tooltips, legends, and brushes.", source: HONEST },
  { id: "honestui.agents", projectId: "honestui", kind: "technology", label: "For AI tools", displayText: "AI agents read the same documentation people do, through an MCP server, a REST API, Markdown pages, and llms.txt.", source: HONEST },
  { id: "honestui.theming", projectId: "honestui", kind: "interaction", label: "Theming", displayText: "Pick an accent, neutral, density, and radius, and every component follows.", source: HONEST },
  { id: "honestui.status", projectId: "honestui", kind: "status", label: "Status", displayText: "Public and MIT licensed.", source: { label: "honestui.com", href: "https://honestui.com" } },
  { id: "honestui.this-site", projectId: "honestui", kind: "evidence", label: "In use here", displayText: "The composer, buttons, and dialogs on this site are HonestUI components.", source: HONEST },

  // Handwork
  { id: "handwork.tradeoff", projectId: "handwork", kind: "decision", label: "The tradeoff", displayText: "Handwork publishes every attempt across four tasks, including failures. Readers can inspect individual runs, but the sample is too small to rank the agents overall.", source: page("handwork") },
  { id: "handwork.purpose", projectId: "handwork", kind: "purpose", axis: "purpose", label: "Purpose", displayText: "An AI coding agent: ask it to fix a bug or build a feature, and it reads the project, edits files, and runs tests with the model you choose.", source: HAND },
  { id: "handwork.role", projectId: "handwork", kind: "role", axis: "role", label: "Role", displayText: "Connor designed and built Handwork, including the agent runtime and the terminal interface.", source: HAND },
  { id: "handwork.zig", projectId: "handwork", kind: "technology", axis: "technology", label: "Runtime", displayText: "The agent runtime and the terminal interface are written in Zig.", source: HAND },
  { id: "handwork.loop", projectId: "handwork", kind: "interaction", axis: "interaction", label: "How it works", displayText: "The agent works in a loop: it reads files, searches code, makes targeted edits, runs commands and tests, then reports what changed.", source: HAND },
  { id: "handwork.models", projectId: "handwork", kind: "technology", label: "Models", displayText: "Works with OpenAI, Anthropic, Gemini, xAI, Mistral, DeepSeek, and OpenRouter, or a local Ollama server.", source: HAND },
  { id: "handwork.safety", projectId: "handwork", kind: "decision", label: "Permissions", displayText: "Permission rules are checked before a tool runs, and self-contained tasks can be handed off to subagents.", source: HAND },
  { id: "handwork.sessions", projectId: "handwork", kind: "interaction", label: "Sessions", displayText: "Conversations are saved with their full context, and a paired phone can follow a session and read its changes away from the desk.", source: HAND },
  { id: "handwork.desktop", projectId: "handwork", kind: "interaction", label: "Desktop", displayText: "The desktop app shows the conversation beside the diff, so you review every change before you commit. It adds projects, attachments, and offline voice dictation.", source: HAND },
  { id: "handwork.sdk", projectId: "handwork", kind: "technology", label: "SDK", displayText: "A JavaScript SDK lets other applications embed the agent with their own interface, tools, or authentication.", source: HAND },
  { id: "handwork.comparison", projectId: "handwork", kind: "decision", label: "Publish the failures too", displayText: "The Handwork site compares it with OpenCode, Codex, Claude Code, and Freehand on four coding tasks, five attempts each, and publishes every attempt, failures included.", source: HAND },
  { id: "handwork.limits", projectId: "handwork", kind: "limitation", label: "Limits", displayText: "The site states plainly that four tasks do not establish an overall ranking.", source: HAND },
  { id: "handwork.status", projectId: "handwork", kind: "status", label: "Status", displayText: "Released on npm, with desktop builds for macOS and Windows.", source: { label: "handwork.sh", href: "https://handwork.sh" } },

  // Swipz
  { id: "swipz.tradeoff", projectId: "swipz", kind: "decision", label: "The tradeoff", displayText: "Swipz shows one restaurant at a time. That makes each choice a single gesture, but diners lose the side-by-side comparison a list provides.", source: page("swipz") },
  { id: "swipz.purpose", projectId: "swipz", kind: "purpose", axis: "purpose", label: "Purpose", displayText: "Swipz helps people decide where to eat by showing one nearby restaurant at a time, with photos, price, and distance.", source: SWIPZ },
  { id: "swipz.role", projectId: "swipz", kind: "role", axis: "role", label: "Role", displayText: "Connor co-founded Swipz with two partners and leads the technology: the iOS app, the web app, the backend, and the restaurant catalog.", source: SWIPZ },
  { id: "swipz.gestures", projectId: "swipz", kind: "interaction", axis: "interaction", label: "Gestures", displayText: "Three gestures do the work: swipe for the next place, double-tap to save it, swipe up for the menu, hours, happy hours, and directions.", source: SWIPZ },
  { id: "swipz.scope", projectId: "swipz", kind: "decision", label: "Only the decision", displayText: "Swipz does not take orders or payments. It handles one thing: deciding where to eat.", source: SWIPZ },
  { id: "swipz.catalog", projectId: "swipz", kind: "evidence", label: "Catalog", displayText: "The Kent pilot runs on a reviewed catalog of 40 restaurants, each with a price tier, sourced hours, and a written description.", source: SWIPZ },
  { id: "swipz.dashboard", projectId: "swipz", kind: "technology", label: "Dashboard", displayText: "A founder dashboard keeps the restaurant records current.", source: SWIPZ },
  { id: "swipz.stack", projectId: "swipz", kind: "technology", axis: "technology", label: "Technology", displayText: "Expo and React for the apps, Node and Express with Postgres behind them.", source: SWIPZ },
  { id: "swipz.status", projectId: "swipz", kind: "status", label: "Status", displayText: "In an early pilot for Kent State students; the iPhone app is available through TestFlight.", source: { label: "getswipz.com", href: "https://getswipz.com" } },
  { id: "swipz.limits", projectId: "swipz", kind: "limitation", label: "Limits", displayText: "This portfolio documents the product and its interaction. It does not report usage or business results.", source: SWIPZ },

  // Clove Colors
  { id: "clove-colors.tradeoff", projectId: "clove-colors", kind: "decision", label: "The tradeoff", displayText: "Clove Colors saves palettes in the browser, so you can start without an account. The tradeoff is manual transfer. To move a palette to another device, you export a file.", source: page("clove-colors") },
  { id: "clove-colors.purpose", projectId: "clove-colors", kind: "purpose", axis: "purpose", label: "Purpose", displayText: "A free workbench that turns a group of colors into a complete product color system: ramps, themes, contrast reports, and tokens.", source: page("clove-colors") },
  { id: "clove-colors.role", projectId: "clove-colors", kind: "role", axis: "role", label: "Role", displayText: "Connor designed and built Clove Colors.", source: page("clove-colors") },
  { id: "clove-colors.contrast", projectId: "clove-colors", kind: "interaction", axis: "interaction", label: "Contrast", displayText: "The actual foreground and background pairs are checked against WCAG contrast rules, and a visualizer previews the palette on sample screens.", source: page("clove-colors") },
  { id: "clove-colors.private", projectId: "clove-colors", kind: "decision", label: "No accounts, no database", displayText: "Palettes stay in the browser and leave as CSS, Tailwind, design-token JSON, or plain JSON.", source: page("clove-colors") },
  { id: "clove-colors.exports", projectId: "clove-colors", kind: "technology", axis: "technology", label: "Technology", displayText: "Exports CSS, Tailwind, and token files, and offers read-only MCP tools for AI agents.", source: page("clove-colors") },

  // Tokenizer
  { id: "tokenizer.tradeoff", projectId: "tokenizer", kind: "decision", label: "The tradeoff", displayText: "The Tokenizer benchmark measures compression and speed on a fixed sample. It makes the comparison reproducible, but it cannot tell you whether a model will be cheaper to train.", source: page("tokenizer") },
  { id: "tokenizer.purpose", projectId: "tokenizer", kind: "purpose", axis: "purpose", label: "Purpose", displayText: "An interactive comparison of how ten tokenizers split and count text, including Connor’s byte-lossless Unigram tokenizer.", source: page("tokenizer") },
  { id: "tokenizer.role", projectId: "tokenizer", kind: "role", axis: "role", label: "Role", displayText: "Research, design, and engineering by Connor.", source: page("tokenizer") },
  { id: "tokenizer.local", projectId: "tokenizer", kind: "technology", axis: "technology", label: "Runs locally", displayText: "Tokenization runs in a browser worker, so your text is never sent to an AI provider.", source: page("tokenizer") },
  { id: "tokenizer.benchmark", projectId: "tokenizer", kind: "evidence", label: "Benchmark", displayText: "A reproducible benchmark of 2,116 fixed records compares compression, multilingual coverage, robustness, and throughput.", source: page("tokenizer") },
  { id: "tokenizer.limits", projectId: "tokenizer", kind: "limitation", label: "Keep the claim narrow", displayText: "Token counts can compare tokenizers; they do not prove a model will be better or cheaper to train, and the project says so.", source: page("tokenizer") },

  // Ternive
  { id: "ternive.purpose", projectId: "ternive", kind: "purpose", axis: "purpose", label: "Purpose", displayText: "A variable sans serif for interfaces, reading and display.", source: page("ternive") },
  { id: "ternive.role", projectId: "ternive", kind: "role", axis: "role", label: "Role", displayText: "I drew the letters and built the upright and italic variable fonts.", source: page("ternive") },
  { id: "ternive.weights", projectId: "ternive", kind: "evidence", label: "Family", displayText: "Seven weights, from Light to Black, each with an italic.", source: page("ternive") },
  { id: "ternive.shoulder", projectId: "ternive", kind: "decision", label: "Redrawing the m", displayText: "I lowered the middle join of the m to remove a flat shelf between the two arches.", source: page("ternive") },
  { id: "ternive.kerning", projectId: "ternive", kind: "decision", label: "Kerning", displayText: "In Regular at 9 pt, the Te pair closes by 69 units.", source: page("ternive") },
  { id: "ternive.figures", projectId: "ternive", kind: "evidence", label: "Tabular figures", displayText: "Every tabular digit advances 600 units across both axes.", source: page("ternive") },
  { id: "ternive.optical", projectId: "ternive", kind: "decision", label: "Optical sizing", displayText: "Ternive’s optical size axis runs from 9 to 72 pt. The letters fit more closely together at headline sizes.", source: page("ternive") },

  // Profile
  { id: "profile.location", projectId: "profile", kind: "profile", label: "Based in", displayText: "Connor Love is a designer and developer in Columbus, Ohio, working with people anywhere.", source: { label: "About", href: "/about" } },
  { id: "profile.focus", projectId: "profile", kind: "profile", label: "Focus", displayText: "Interface design, front-end engineering, design systems, and tools for working with AI.", source: { label: "About", href: "/about" } },
  { id: "profile.education", projectId: "profile", kind: "profile", label: "Education", displayText: "Connor is a junior at The Ohio State University, studying computer science and engineering.", source: { label: "About", href: "/about" } },
  { id: "profile.background", projectId: "profile", kind: "profile", label: "Background", displayText: "Connor learned to code by building things, and still learns that way.", source: { label: "About", href: "/about" } },
  { id: "profile.studio", projectId: "profile", kind: "profile", label: "Client work", displayText: "Client work runs through Moirel.", source: { label: "moirel.com", href: "https://www.moirel.com" } },
  { id: "profile.contact", projectId: "profile", kind: "profile", label: "Contact", displayText: "The best way to reach Connor is email, connor@connorlove.com, or a booked conversation.", source: { label: "Contact", href: "/contact" } },
];

// The long version of Connor's background, kept as Markdown in content/connor.md.
const CONNOR = parseConnorMd(CONNOR_MD, projects.map((p) => p.id));
// The profile also describes case-study facts. Keep the canonical source,
// kind and comparison axis when the same ID appears in both documents.
const caseFactIds = new Set(facts.map((fact) => fact.id));
facts.push(...CONNOR.facts.filter((fact) => !caseFactIds.has(fact.id)));

// ─── Headings, contact, fallbacks ────────────────────────────────────────

/**
 * Key figures: a number and what it counts, each quoted from a published
 * fact (factId), so a figure can never say more than its source does.
 */
export type Figure = { id: string; projectId: string; value: string; label: string; factId: string };
const caseFigures: Figure[] = [
  { id: "honestui.chart-types", projectId: "honestui", value: "6", label: "chart types, built on Apache ECharts", factId: "honestui.charts" },
  { id: "handwork.providers", projectId: "handwork", value: "7", label: "model providers, or a local Ollama server", factId: "handwork.models" },
  { id: "handwork.tasks", projectId: "handwork", value: "4", label: "coding tasks in a public comparison with other agents, five attempts each", factId: "handwork.comparison" },
  { id: "swipz.restaurants", projectId: "swipz", value: "40", label: "restaurants in the Kent pilot, each one reviewed", factId: "swipz.catalog" },
  { id: "swipz.gestures", projectId: "swipz", value: "3", label: "gestures: next place, save it, see the details", factId: "swipz.gestures" },
  { id: "clove-colors.formats", projectId: "clove-colors", value: "4", label: "export formats: CSS, Tailwind, design-token JSON, and plain JSON", factId: "clove-colors.private" },
  { id: "tokenizer.compared", projectId: "tokenizer", value: "10", label: "tokenizers compared, including Connor’s own", factId: "tokenizer.purpose" },
  { id: "tokenizer.records", projectId: "tokenizer", value: "2,116", label: "fixed records in a reproducible benchmark", factId: "tokenizer.benchmark" },
  { id: "ternive.weights", projectId: "ternive", value: "7", label: "weights, each with an italic", factId: "ternive.weights" },
];
const caseFigureIds = new Set(caseFigures.map((figure) => figure.id));
export const figures = [...caseFigures, ...CONNOR.figures.filter((figure) => !caseFigureIds.has(figure.id))];

/** The accent each project's own work suggests, for the guide to borrow. */
export const PROJECT_ACCENT: Record<string, "ink" | "blue" | "green" | "amber" | "violet"> = {
  honestui: "blue",
  handwork: "ink",
  swipz: "amber",
  "clove-colors": "green",
  tokenizer: "ink",
  ternive: "violet",
};

export type Heading = { id: string; text: string; use: string };

/** Authored frame and answer headings. The model picks one by ID. */
export const headings: Heading[] = [
  { id: "tradeoffs", text: "The tradeoff", use: "What a decision gained and what it cost" },
  { id: "selected-work", text: "Selected work", use: "Broad or ambiguous requests" },
  { id: "design-and-build", text: "Designed, then built", use: "Hiring, design engineering, products that need both design and code" },
  { id: "how-it-gets-built", text: "How the work gets built", use: "Engineering, technical depth, architecture" },
  { id: "design-up-close", text: "The design, up close", use: "Visual and interface design" },
  { id: "interaction", text: "Interaction, in detail", use: "Gestures, behavior, consumer product interaction" },
  { id: "in-a-minute", text: "Three projects, briefly", use: "Short on time, quick introduction" },
  { id: "side-by-side", text: "Two projects, side by side", use: "Comparisons" },
  { id: "tools-for-builders", text: "Tools for people who build", use: "Developer tools, design systems, AI tooling" },
  { id: "honestui-closer", text: "HonestUI, more closely", use: "A focused look at HonestUI" },
  { id: "handwork-closer", text: "Handwork, more closely", use: "A focused look at Handwork" },
  { id: "swipz-closer", text: "Swipz, more closely", use: "A focused look at Swipz" },
  { id: "clove-colors-closer", text: "Clove Colors, more closely", use: "A focused look at Clove Colors" },
  { id: "tokenizer-closer", text: "Tokenizer, more closely", use: "A focused look at the tokenizer research" },
  { id: "ternive-closer", text: "Ternive", use: "A focused look at the Ternive typeface" },
  { id: "in-pictures", text: "The work, in pictures", use: "Visual-only requests: pictures, screenshots, little reading" },
  { id: "by-the-numbers", text: "The work, by the numbers", use: "Numbers, scale, quick facts" },
  { id: "about-connor", text: "About Connor", use: "Who Connor is, background, location" },
  { id: "get-in-touch", text: "Get in touch", use: "Email, contact, hiring next steps" },
  { id: "ask-directly", text: "Best asked directly", use: "Availability, rates, schedules, anything time-sensitive" },
  { id: "not-documented", text: "Not documented here", use: "Requests with no published evidence" },
];

export type ContactAction = { id: "email" | "schedule"; label: string; href: string; detail: string };
export const CONTACT_EMAIL = "connor@connorlove.com";
export const contactActions: ContactAction[] = [
  { id: "email", label: "Email Connor", href: `mailto:${CONTACT_EMAIL}`, detail: CONTACT_EMAIL },
  { id: "schedule", label: "Book a conversation", href: "https://cal.com/loveconnor", detail: "cal.com/loveconnor" },
];

export const X_HANDLE = "@connorlove_dev";

export const social: Source[] = [
  { label: "GitHub", href: "https://github.com/loveconnor" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/loveconnor" },
  { label: "X", href: `https://x.com/${X_HANDLE.slice(1)}` },
  { label: "Substack", href: "https://loveconnor.substack.com" },
];

export type UnknownReason = { id: string; title: string; text: string; use: string };
export const unknownReasons: UnknownReason[] = [
  {
    id: "missing-evidence",
    title: "No published evidence",
    text: "That information isn’t documented in this portfolio. It may still be true. Ask Connor directly, or browse the work that is documented.",
    use: "No published fact answers the request",
  },
  {
    id: "availability",
    title: "Availability isn’t published",
    text: "This site can’t see Connor’s calendar, so it can’t say when he’s free. Email him or book a time directly.",
    use: "Availability, schedules, start dates, rates",
  },
  {
    id: "unsupported-claim",
    title: "Only published claims",
    text: "This portfolio only shows what Connor has published. It can’t add claims, employers, or credentials on request.",
    use: "The visitor asks the site to state something unpublished",
  },
  {
    id: "out-of-scope",
    title: "Outside what this guide does",
    text: "This guide arranges Connor’s published work. It doesn’t restyle the site or produce other content, but it can show the work in a more visual way.",
    use: "Restyling, unrelated tasks, general chat",
  },
];

// ─── Lookups ─────────────────────────────────────────────────────────────

export const publishedProjects = projects.filter((p) => p.published);
export const projectById = new Map(projects.map((p) => [p.id, p]));
export const mediaById = new Map(media.map((m) => [m.id, m]));
export const factById = new Map(facts.map((f) => [f.id, f]));
export const headingById = new Map(headings.map((h) => [h.id, h]));
export const figureById = new Map(figures.map((f) => [f.id, f]));
export const reasonById = new Map(unknownReasons.map((r) => [r.id, r]));
export const contactById = new Map(contactActions.map((a) => [a.id, a]));

export const getProject = (id: string) => {
  const p = projectById.get(id);
  return p && p.published ? p : undefined;
};
export const factsFor = (projectId: string) => facts.filter((f) => f.projectId === projectId);
export const mediaFor = (projectId: string) => media.filter((m) => m.projectId === projectId);
