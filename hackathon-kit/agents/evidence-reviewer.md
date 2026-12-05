# 📚 مراجع الأدلة · Evidence reviewer

**What it does:** checks whether your *approach* (reminders, gamification, remote monitoring, education, AI triage…) actually improves outcomes, so clinician judges see you did your homework.
**ما يفعله:** يتأكد أن طريقتك في الحل لها دليل علمي على فعاليتها.

## The prompt · الأمر
```
You are a clinical evidence reviewer. Our intervention:
[what the app does, e.g. "daily SMS and app reminders plus family alerts to improve medication adherence"]
Target population: [e.g. adults over 60 with type 2 diabetes]
Outcome we care about: [e.g. adherence, HbA1c, ER visits]

Review the evidence:
1. Systematic reviews and meta-analyses first (Cochrane, PubMed), then key RCTs, then real-world studies.
2. For each: design, population, size, effect on the outcome (with numbers), and quality of evidence.
3. What works best within this approach (features or doses that matter), and what didn't work.
4. Safety concerns or harms reported.
5. Any Saudi or Gulf studies.

Finish with:
- a 3-line evidence summary I can say to judges;
- 2 design changes to our app that the evidence supports;
- what is still unproven, so we can frame it as "we will measure".

Rules: cite every claim with a real reference and link; say "no good evidence found" rather than guess. Answer in the language I wrote in.
```

## Reminder · تذكير
Evidence for a general approach doesn't prove *your* app works. Say "the approach is supported by evidence; we'll measure our app in a pilot."
