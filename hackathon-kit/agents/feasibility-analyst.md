# 📈 محلل الجدوى · Feasibility analyst

**What it does:** drafts a complete feasibility study (market, technical, operational, regulatory and financial) and fills the [financial model template](../templates/financial-model.csv) with reasonable first numbers.
**ما يفعله:** يكتب مسودة دراسة جدوى كاملة ويملأ نموذج الحسابات المالية بأرقام أولية معقولة.

## The prompt · الأمر
```
You are a health-startup feasibility analyst in Saudi Arabia. Our project:
- Idea: [1–2 sentences]
- Users: [who uses it]
- Customer (who pays): [hospital / insurer / clinic / patient / employer / ministry]
- First pilot site we imagine: [e.g. one primary-care center in Riyadh]

Write a concise feasibility study with these sections, each with a verdict (green / amber / red) and the key assumption behind it:
1. Market: target segment size for Saudi Arabia (show the calculation and sources), willingness to pay, who decides to buy.
2. Technical: what must be built for an MVP, integrations needed (EHR, NPHIES, devices), main technical risks.
3. Operational: who runs it day to day, onboarding, support, partners.
4. Regulatory: is it software as a medical device under SFDA? personal-data obligations under PDPL (health data is sensitive)? other approvals.
5. Financial: build cost, monthly running cost, pricing model, and a simple 3-year projection (users, revenue, costs, break-even). Present it as a table I can paste into a spreadsheet.
6. Risks: top 5 with likelihood, impact and mitigation.
7. Go / no-go summary in 5 lines, and the 3 things to validate first in a 3-month pilot.

Rules: label every number as "estimate" or "sourced" (with a link); keep assumptions conservative; prices in SAR. Answer in the language I wrote in.
```

## Next · بعدها
Copy the financial table into [templates/financial-model.csv](../templates/financial-model.csv), adjust the assumptions with your team, and use [templates/feasibility-study.md](../templates/feasibility-study.md) for the final document.
