# Prototype Studio v2: plan (reviewed by Antigravity, checked against competitors)

## Where we stand vs. the field (GitHub stars, Dec 2026)
| Repo | Stars | What it does | What it lacks for us |
|---|---|---|---|
| abi/screenshot-to-code | 81.6k | screenshot → code | one magic trick, no domain, no voice |
| AntonOsika/gpt-engineer | 54.9k | prompt → codebase (CLI) | developers only |
| firecrawl/open-lovable | 29.0k | clone a website as React | web only, English-first |
| onlook-dev/onlook | 28.2k | visual editor for React | designers/devs |
| wandb/openui | 22.8k | describe UI, see it live | generic, no mobile flow |
| dyad-sh/dyad | 22.5k | local Lovable alternative | power users |
| stackblitz-labs/bolt.diy | 20.2k | full-stack app builder | devs, slow, costly |
| vercel-labs/json-render | 20.0k | generative-UI framework | a library, not a product |
| a2ui-project/a2ui | 19.3k | generative-UI protocol | a protocol |

**The gap nobody owns:** voice → *mobile* prototype in ~10 s, for *non-coders*, *RTL-first*, with *clinical safety* and *pitch* built in. Lesson from the leaders: one jaw-drop trick in a 10-second GIF (screenshot-to-code) beats feature lists.

## Our jaw-drop trick
"Speak an idea in Arabic → three different apps appear on three phones in seconds → tap one → it's a real, shareable app (and exportable code)."

## Phase 1: before the workshops (20 Dec)
1. **Three directions in one cheap call.** One small call returns 3 concepts with *forced different lenses* (for example patient, family/caregiver, clinician), each with its own name, angle and style. Then the 3 home screens render in parallel. The user picks one, and the full app streams as today. After picking: a style/colour switcher (no free-text "mix").
2. **Three design languages, nailed in Arabic RTL:** `clinical` (calm, thin lines, Plex), `warm` (soft, rounded, Readex), `bold` (sharp, huge numbers, Alexandria). Each changes shapes, hero, type and spacing, not just colour.
3. **New blocks:** `calendar` (week strip), `medcard`, `onboarding`, `timer` (breathing/exercise).
4. **Voice everywhere:** speak a change request too, not just the first idea.
5. **Next moves:** 3 tailored suggestion chips after each build, applied in one tap.

## Phase 2: before the event (23 Jan)
6. **"Pitch ready" drawer** (merges four co-pilot ideas): judge's score on 5 criteria → "Fix top 3" in one tap (also applies patient/safety findings) → a 60-second pitch script plus 3 likely judge questions, synced with **Demo mode** (the phone taps through as the script plays).
7. **Optional idea sharpening:** 2 tap-to-answer questions before the build when the idea is vague.
8. **Role toggle:** patient / family / clinician view of the same app.
9. **Export to code:** download a runnable Next.js project, or open it in StackBlitz in one click. (Our blocks are already React, so this is low-lift and the #1 star catalyst.)

## Phase 3: launch (after the event)
10. **Block registry as an npm package:** developers embed our typed JSON → RTL React blocks in their own AI apps.
11. **README that sells in 5 seconds:** 20-second GIF, live demo, Deploy-to-Vercel button, good-first-issue board. HIH7 participants become the first contributors.
12. Launch: Show HN, Product Hunt, Arabic dev communities, other hackathons. Packs for other domains (education, government) come from the community.

## Phase 1 status (shipped 5 Dec)
Concept picker, three design styles, calendar/medcard/onboarding/timer blocks, next-move chips, undo/redo/original. Live at prototype-studio-three.vercel.app.

## Your images and data in the prototype (new feature, proposed for Phase 2)
**Feasible, and safe if we keep one rule: the model never supplies a URL; it only references assets we stored and named.**
- **Upload:** `/api/assets` accepts PNG/JPEG/WebP only (no SVG: it can carry scripts), max 2 MB, max 6 per prototype. The server re-encodes each image (strips EXIF/location, resizes to ≤1600 px) and stores it in Vercel Blob. It returns our own id, e.g. `img_k3f9q2`.
- **Understanding:** Haiku looks at each image once (vision) and writes a one-line description: "logo, navy and white", "product photo: glucose meter". The build prompt gets the list of ids with descriptions, so the model places them sensibly.
- **Schema:** `meta.logo` (asset id, shown in the app bar and on the share page); new block `image` `{asset, alt, shape: wide|square|round, caption?}`; optional `image` on `hero`, `list` items and `choices` cards. Validation drops any asset id that isn't in this prototype's list, and anything URL-like is rejected. Rendering uses object-fit cover with theme-matched rounded corners per style.
- **Data:** paste numbers or upload a CSV (≤ 200 rows). It's parsed in the browser, and a compact summary (columns plus rows) goes into the prompt. The model maps it into `chart`, `stats` and `list`. The server checks that chart values actually appear in the data, so numbers can't be invented.
- **Safety:** a visible note says no real patient data and no identifiable faces. Images get the same "prototype, not a medical app" framing. Shared links keep working, because assets are public on our domain under unguessable ids.
- **Cost:** one small vision call per image, roughly $0.0002 each.

## Toolkit roadmap (the repo becomes a full kit, not just a website)
1. **`hackathon-kit/` folder (no code, before the 20 Dec workshops):** pitch deck template (AR/EN), one-pagers on SFDA software-as-a-medical-device, PDPL and NPHIES, judging criteria, problem-validation canvas.
2. **Export as a runnable Next.js project / open in StackBlitz.**
3. **npm package `@prototype-studio/blocks`:** the RTL JSON-to-React blocks as a reusable library.
4. **Synthetic patient data:** FHIR bundles with Saudi names and common conditions, usable in prototypes and by coders.
5. **CLI:** `npx prototype-studio "idea"`, which prints a share link.
6. **MCP server:** Claude/Cursor can build and edit prototypes from a chat.
7. **Remixable gallery** of HIH7 prototypes (opt-in).
These reinforce each other: the kit brings participants, the gallery shows results, and export, npm, CLI and MCP bring developers and stars.

## Cut / deferred
- "Reality check" against existing apps (Haiku would hallucinate features without live search).
- `playful` and `official` styles, `bodymap`, and extra languages: after launch, as community packs.

## Guardrails
Every co-pilot feature is a suggestion, never a required step. Low effort, strict validation and the script cleaner stay. Cost target: under 1 cent per full session.
