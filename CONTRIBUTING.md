# Contributing · المساهمة

Thank you for helping. This project is used at health hackathons, so changes should keep it simple for people who have never coded.

## Setup

```bash
npm install
cp .env.example .env.local   # add your own OPENROUTER_API_KEY (or ANTHROPIC_API_KEY)
npm run dev                  # http://localhost:3000/?demo=1 works without a key
```

Before opening a pull request:

```bash
npx tsc --noEmit
npx eslint src
node scripts/check-contrast.mjs
```

## Good first contributions

| Contribution | Where |
|---|---|
| A starter idea for the gallery | `src/lib/starters.ts` (Arabic and English) |
| A persona for the patient review | `src/lib/personas.ts` |
| A colour theme | `src/lib/themes.ts`, then run the contrast check |
| An icon | `ICONS` in `src/lib/spec.ts` and the map in `src/components/Icon.tsx` |
| A new block type | schema in `src/lib/spec.ts`, renderer in `src/components/prototype/Blocks.tsx`, styles in `prototype.css`, and one line in the catalog in `src/server/prompt.ts` |
| UI copy or a translation | `src/lib/i18n.ts` |

## Design rules

- Logical CSS properties only (`inset-inline-start`, `margin-inline`), never `left`/`right`, so Arabic and English mirror.
- Never letter-space Arabic. No italics in Arabic.
- Western digits in generated content; one numeral system per screen.
- No green as a status colour; “good” is blue with a check icon. Status is never shown by colour alone.
- Text from the model or a share link is always rendered as text. Never `dangerouslySetInnerHTML` with spec data.

## Pull requests

Keep each pull request to one change, with a screenshot for anything visual (Arabic and English if the change touches layout).
