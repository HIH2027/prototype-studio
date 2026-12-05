# Prototype Studio · استوديو النماذج

**From a spoken idea to a clickable health-app prototype in about a minute.**
Built for health hackathons, open to every health hackathon.

احكِ فكرتك الصحية بصوتك أو اكتبها، وخلال دقيقة يكون عندك نموذج تطبيق تضغط فيه وتعدّله وتشاركه مع لجنة التحكيم برمز QR.

## What it does

- **Talk, don't configure.** Describe the idea by voice (Arabic or English, mixed is fine) or text. Screens appear on a phone as Claude writes them.
- **Edit by touching.** Switch to *Edit* and tap any text on the phone to rewrite it, or ask for a change: “add a nearby pharmacies screen”.
- **Try it as a patient.** Pick a persona (an older woman with weak eyesight, a busy student, a pilgrim who doesn’t read Arabic, an ER nurse). The phone switches lens and a review shows where that person gets stuck.
- **Safety check.** A clinical-safety and privacy pass that flags diagnosis-like wording, missing escalation, implausible doses and unnecessary personal data.
- **Share and pitch.** One tap gives a short link and QR code judges can open on their own phones, plus a pitch view that tours the screens next to the problem and solution.

Prototypes are for demonstration, not clinical use. Don’t enter real patient data.

## How it works

The model never writes code. It writes a small JSON spec (screens made of blocks such as `hero`, `field`, `list`, `chart`, `chat`, `places`) constrained to a fixed catalog. Every line it streams is validated with Zod and rendered by a hand-designed React component set, so every prototype gets the same typography, right-to-left support and contrast-checked colour themes. Shared links are re-validated before rendering and text is only ever rendered as text.

```
voice / text ─▶ /api/generate ─▶ Claude (streams JSON Lines)
                                  │  validated per screen (src/lib/spec.ts)
                                  ▼
                        phone renderer (src/components/prototype)
```

| Path | What lives there |
|---|---|
| `src/lib/spec.ts` | The spec schema: block catalog, themes, icons |
| `src/server/prompt.ts` | Design, clinical-safety and language rules given to the model |
| `src/components/prototype/` | The phone and every block type, plus its CSS |
| `src/lib/themes.ts` | Colour themes; `node scripts/check-contrast.mjs` verifies WCAG contrast |
| `src/server/guard.ts` | Same-origin check, optional access code, rate limits |

## Run it

```bash
npm install
cp .env.example .env.local   # then add ANTHROPIC_API_KEY
npm run dev
```

Open <http://localhost:3000>. Add `?demo=1` to load a sample prototype without calling the API.

### Configuration

| Variable | Required | Purpose |
|---|---|---|
| `ANTHROPIC_API_KEY` | yes | Claude API key |
| `CLAUDE_MODEL` | no | Defaults to `claude-opus-5-5` |
| `ACCESS_CODE` | no | Require an event code before anyone can generate |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | no | Upstash Redis: short share links and shared rate limits |
| `LIMIT_GENERATE`, `LIMIT_REVIEW`, `LIMIT_SHARE`, `LIMIT_DAILY_TOTAL` | no | Abuse limits per IP and per day |

### Host it for your own hackathon

Deploy to Vercel, add the Upstash Redis integration from the Vercel Marketplace, set `ANTHROPIC_API_KEY` and `ACCESS_CODE`, and share the code with your participants. In production the studio refuses to call the model until both Redis and an access code are configured, so a public link can't drain your API credits.

## Contributing

Contributions are welcome, especially from hackathon participants. See [CONTRIBUTING.md](CONTRIBUTING.md). Good first contributions: a new block type, a new persona, a starter idea, a translation, or a fix to a prototype that rendered badly.

## License

MIT
