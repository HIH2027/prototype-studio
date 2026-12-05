<p align="center">
  <img src="docs/images/three-styles.png" alt="Three directions for one idea: a family app, a care-team dashboard and a patient app, each in its own design style" width="880">
</p>

<p align="center">
  <img src="public/ibni-mark.svg" alt="Ibni logo" width="56">
</p>

<h1 align="center">ابنِ · Ibni — Prototype Studio</h1>

<p align="center">
  <strong>Speak a health idea. Get three clickable app directions in seconds.</strong><br>
  The open-source prototyping studio for health hackathons, Arabic-first and right-to-left done right.
</p>

<p align="center">
  <a href="https://ibni.site"><strong>Try it live →</strong></a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="hackathon-kit/">Hackathon kit</a> ·
  <a href="LICENSE">MIT license</a>
</p>

<p align="center">
  <img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-0B1F3A?style=flat-square">
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16-0B1F3A?style=flat-square&logo=nextdotjs">
  <img alt="Arabic and English" src="https://img.shields.io/badge/RTL-Arabic%20%2B%20English-0B1F3A?style=flat-square">
  <img alt="PRs welcome" src="https://img.shields.io/badge/PRs-welcome-0B1F3A?style=flat-square">
</p>

---

Clinicians, pharmacists and students have the best ideas in a health hackathon, and the least time to build them. Prototype Studio turns a spoken or written idea into a polished, clickable phone app that judges can open on their own phones, then helps the team sharpen it and pitch it. No design tools, no code.

احكِ فكرتك الصحية بصوتك أو اكتبها، وخلال ثوانٍ تحصل على ثلاثة اتجاهات لتطبيق تضغط فيه وتعدّله وتشاركه مع لجنة التحكيم برمز QR.

## ✨ What it does

- **Three directions, not one.** Every idea comes back as three distinct concepts (for the patient, the family and the care team), each with its own name, logo, colour and design language. Pick one and the full app is built around it.
- **Real design, not wireframes.** Hand-crafted components in three styles (calm clinical, warm and human, bold and modern) with proper Arabic typography, right-to-left layouts and contrast-checked colours.
- **Your logo, photos and data.** Attach a logo, product photos or a CSV, and they appear in the app: the logo in the header, photos in banners and cards, your real numbers in the charts.
- **Edit by touch or by voice.** Tap any text on the phone to rewrite it, or just ask: “add a nearby pharmacies screen”. Undo, redo, or go back to the original at any time.
- **Step into your user's shoes.** See the app as a patient with a cataract, a pilgrim who can't read Arabic, a student who quits after three taps, or an ER nurse who only glances for three seconds. An expert review is one tap away.
- **Ready to pitch.** A judge-style score on five criteria, the three fixes that matter most (applied in one tap), a one-minute pitch script that drives the phone screen by screen, and the questions judges are likely to ask.
- **Share in one tap.** A short link and QR code that opens the app on any phone, a projector-friendly pitch view, and an embed mode for slides and websites.

<p align="center">
  <img src="docs/images/studio.png" alt="The studio: describe your idea by voice or text, or start from a ready-made idea" width="880">
</p>

<p align="center">
  <img src="docs/images/share.png" alt="A shared prototype with its problem, solution and audience, and a QR code to try it on a phone" width="880">
</p>

## 🧠 How it works

A language model never writes free-form code here. It fills a **closed catalog of hand-designed components** (screens made of blocks like hero, stats, chart, medicine card, calendar, chat, timer and map) as structured data. Every piece is validated before it reaches the screen, and text is only ever rendered as text, so every prototype is safe to share and consistently polished, whatever the model writes.

Behind it:
- **Streaming:** screens appear one by one as they are generated.
- **Memory:** repeated ideas and identical requests are served instantly from a cache, and similar past ideas are recalled so new directions don't repeat.
- **Clinical guardrails:** guidance instead of diagnosis, an escalation path where there's real danger, and plausible doses and values.

| | |
|---|---|
| `src/lib/spec.ts` | The component catalog and its validation |
| `src/components/prototype/` | The phone, every block and the three design styles |
| `src/server/` | Model prompts, streaming, memory, limits and storage |
| `hackathon-kit/` | Everything teams need around the prototype |

## 🚀 Quick start

```bash
git clone https://github.com/HIH2027/prototype-studio.git
cd prototype-studio
npm install
cp .env.example .env.local   # add your model provider key
npm run dev
```

Open <http://localhost:3000>. Add `?demo=1` to explore a sample app without any key.

Configuration lives in [`.env.example`](.env.example): a model provider key, an optional event access code, usage limits, and a Redis store for production (shared limits, short share links and uploaded images).

### Host it for your hackathon

Prototype Studio is a standard Next.js app. Deploy it to Vercel or any Node host, connect a Redis store, add your model key, and optionally set an access code for your participants. Per-visitor and daily limits keep costs predictable; a full session typically costs well under a cent.

## 🧰 Health Hackathon Kit

The repo also ships a practical [hackathon kit](hackathon-kit/) on a 48-hour roadmap:

- **[Websites & tools](hackathon-kit/resources.md)** Start with [Jellykit](hackathon-kit/resources.md#jellykit) for files, screenshots, and QR codes. Find open-source alternatives, Saudi health data, and research sources when you need them.
- **[Research agents](hackathon-kit/agents/)** Copy-paste prompts to investigate workflows, test assumptions, and audit pitch claims, plus open-source tools for literature research.
- **[Templates](hackathon-kit/templates/):** feasibility study, 3-year financial model, business model, problem-validation canvas and a 10-slide pitch deck.
- **[Saudi rules in one page each](hackathon-kit/regulation/):** SFDA software as a medical device, PDPL personal data protection, and NPHIES.

## 🤝 Contributing

Contributions are very welcome, especially from hackathon participants. Good first contributions: a starter idea, a patient persona, a colour theme, a new component, a translation, or a resource for the kit. See [CONTRIBUTING.md](CONTRIBUTING.md).

## ⚖️ Responsible use

Prototypes are for demonstration and learning, not clinical use. Don't enter real patient data, and check the official regulations before building anything real.

## 📄 License

[MIT](LICENSE)
