# وكلاء البحث · Research agents

Copy a prompt into a new chat and fill in the `[brackets]`. Enable web search for tasks that need current sources.
انسخ الأمر في محادثة جديدة واملأ ما بين الأقواس. فعّل البحث في الويب للمهام التي تحتاج مصادر حديثة.

| Agent | Use it when | Time |
|---|---|---|
| [🔎 Problem researcher](problem-researcher.md) · باحث المشكلة | You need numbers and sources proving the problem is real | Day 1 |
| [🧭 Competitor scout](competitor-scout.md) · مستكشف المنافسين | You need to know what already exists, locally and globally | Day 1 |
| [📚 Evidence reviewer](evidence-reviewer.md) · مراجع الأدلة | You need to know whether your approach works clinically | Day 1 |
| [🎤 Interview designer](interview-designer.md) · مصمم المقابلات | You're about to talk to patients or clinicians | Day 1 |
| [Workflow investigator](workflow-investigator.md) · محقق مسار العمل | You need to see where a real handoff breaks and who can confirm it | Day 1 |
| [Assumption stress tester](assumption-stress-test.md) · مختبر فرضية المشروع | You want to test the riskiest adoption assumption before building around it | Day 1–2 |
| [📈 Feasibility analyst](feasibility-analyst.md) · محلل الجدوى | You need a feasibility study and a simple financial model | Day 2 |
| [Pitch claim auditor](pitch-claim-auditor.md) · مدقق ادعاءات العرض | You want to trace the numbers in your pitch to their original sources | Before the pitch |
| [⚖️ Judge simulator](judge-simulator.md) · محاكي لجنة التحكيم | You want to rehearse the hardest questions before you pitch | Before the pitch |

**Rules that make them work · قواعد مهمة**
- Always ask for sources, and open at least two of them yourself. AI can invent citations.
- Never paste real patient data into any AI tool.
- The agents answer in the language you write in.

## Open-source research tools

أدوات مفتوحة للفرق التي تحتاج بحثًا يمكن مراجعته وتكراره. اختر الأداة بحسب المهمة.

| Tool · الأداة | Use it when · متى تستخدمها | License |
|---|---|---|
| [Lit Review Agent Tools](https://github.com/brycewang-stanford/lit-review-agent-tools) | Search multiple scholarly indexes with scripts from the repository. Use its open-access resolver to find available full text and save the search queries for your team. | CC0-1.0 |
| [ASReview LAB](https://github.com/asreview/asreview) | Screen a long list of titles and abstracts. You label examples, and the software prioritizes what a human should read next. | Apache-2.0 |
| [PaperQA](https://github.com/Future-House/paper-qa) | Ask a specific question about a collection of papers the team can access. Open the cited passages and check that they support the answer. Model or embedding providers can incur costs. | Apache-2.0 |

For a weekend-sized review, try the [evidence reviewer](evidence-reviewer.md) and [primary research sources](../resources.md). Save the query, date, and source links so another teammate can reproduce the search.
