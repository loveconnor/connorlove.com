# connorlove.com — a portfolio that composes itself

The visitor says what they want to see; the page rearranges Connor's published work around that request. A conventional portfolio (Work, About, Contact, full case studies) is always there, and the opening page works before anyone types.

```bash
npm install
cp .env.example .env.local   # add ANTHROPIC_API_KEY or OPENAI_API_KEY
npm run dev                  # http://localhost:3000
npm test                     # compiler guarantees (G02–G04)
npm run eval                 # 30 request cases against a running server
npm run build
```

Without AI credentials, development uses a **keyword stand-in** for the model (labelled in "How this works"). It streams through the same structured-output path, compiler, and renderer as the real model, so the whole interface can be developed offline. Production without credentials shows the guide as unavailable, and the portfolio still works as an ordinary site.

## How a request becomes a page

```
visitor text ──► /api/compose ──► model (Anthropic or OpenAI, streamText + Output.array)
                     │                 returns IDs only: frame, then 1–5 modules
                     ▼
              semantic compiler ──► trusted module data ──► NDJSON events ──► React renderer
              (lib/composition)      (content/registry)                       (fixed components)
```

- **The model selects; it never writes.** It returns a plan of IDs (`lib/composition/schema.ts`). The compiler (`lib/composition/compiler.ts`) checks every ID against the published registry, checks that facts and media belong to the project they appear with, applies the composition rules (one lead, one comparison, family ordering, no repeated evidence, a still can never be a recording, ~350-word budget), and resolves IDs to reviewed text. Nothing else reaches a component.
- **Four families** (overview, story, comparison, answer) and **six modules** (project, comparison, evidence, answer, contact, unknown) render from `components/composition/`.
- **Streaming:** the first view assembles as validated modules arrive; refinements buffer the complete plan and apply once. Every event carries a request and revision ID; late events from superseded or stopped requests are ignored. Stop aborts the provider call. One automatic repair is allowed, and only before anything has been shown.
- **The movement:** when a visible artifact becomes the lead of the new view, it travels there (View Transitions API, 360ms). Off-screen sources fade instead; refinements slide retained modules and fade the rest. Reduced motion swaps instantly. See `components/portfolio/transitions.ts`.
- **State:** `components/portfolio/compose-provider.tsx` lives in the root layout and owns the draft, request, current view, and up to ten earlier views. The composer (`composer.tsx`) is a single instance that docks into a bottom band after the first view without remounting.
- **Sharing:** `/s/[id]` encodes only the normalized plan (no question, no history), compressed into the link. It is recompiled against the current registry on every visit, so retired content cannot survive in an old link; if a plan no longer compiles, the page says "This view has changed". Shared pages are `noindex` with a neutral title.

## Content

`content/registry.ts` is the only source of claims: projects, facts (each with a source and an optional comparison axis), media (with mobile crops, the Handwork recording's transcript), authored headings, contact actions, and the honest fallbacks for missing evidence. The model sees it through `lib/composition/prompt.ts`. To add a project, add its record, facts, and media; nothing else needs redesigning. Bump `CONTENT_VERSION` when facts change.

Facts come from the published case studies and project sites. HonestUI and Handwork media come from the projects' own folders (`HonestUI/x-media`, `handwork-site/public/media`), re-encoded for the web. **Before launch, Connor should review the wording of every `displayText`.**

## Routes

| Route | |
| --- | --- |
| `/` | Authored opening (server-rendered), composer, selected work, more work, about, contact |
| `/work`, `/projects/[slug]` | Every project; full case studies with facts and sources. Old `/work/[slug]` URLs redirect |
| `/about`, `/contact` | Plain pages, useful without JavaScript |
| `/s/[id]` | Shared composition |
| `/api/compose`, `/api/share` | Same-origin POST only; 16KB bodies; rate limits in production |

## Design system

- **Type:** Ternive by Connor Love (variable 300–900, upright and italic, automatic optical sizing, `public/fonts`), self-hosted with `next/font/local`. Roles in `app/globals.css`: `.t-h1` 44/48, `.t-h2` 28/34, `.t-name` 20/26, `.t-body` 18/28, `.t-ui` 15/22, `.t-caption` 14/21, with mobile sizes.
- **Colour:** page `#F8F8F6`, surface `#FFF`, ink `#191C1A`, muted `#626763`, rule `#D8DDD8`, control border `#858B85`, focus `#2457D6`, error `#9D2B22`. The model cannot change any of them.
- **Grid:** 1280px shell; 176px context margin, 48px gap, 1056px canvas from 1180px up; single column below with 32px / 20px gutters.
- **HonestUI:** Button, Textarea, Dialog, Field, and Tooltip source in `components/ui/`, from `honestui/honestui@ed8d402` (`registry/default/ui`), with only import paths rewritten. Themed through tokens. Dialogs load on first hover, focus, or press to keep Base UI out of the initial bundle.
- Site CSS lives in `@layer components` so utility classes (including HonestUI's) win where applied.

## Limits and operations

- Generation limits (production): 6/minute and 40/day per client, plus a server-wide daily cap. In-memory and per instance; move to a shared store if traffic grows.
- Logs record request IDs, timings, outcome codes, module counts, and families, never the visitor's text.
- The provider key is server-only.

## Measured (local production build)

- Initial JS on `/`: ~208KB gzipped (target 200KB). The remainder is the React/Next.js runtime; Zod and Base UI are kept out of the initial bundle.
- Fonts: 58KB. No horizontal overflow at 320, 390, 768, 1024, 1440 on every route and on composed views.
- `npm test`: 9/9. `npm run eval`: 30/30 structural checks with the offline stand-in. **Run `npm run eval` again with a real model key** before launch; relevance still needs a human read.

## Still to do before launch

- Owner review of every fact; add 8–12 per core project where evidence exists.
- Real-device testing of the docked composer with the on-screen keyboard (iOS Safari, Android Chrome).
- Model evaluation with the chosen provider; field Core Web Vitals after launch.

The previous version of the site is saved in `git stash list` as "backup: previous portfolio before compose rebuild".
