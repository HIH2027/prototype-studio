# منصة نفيس · NPHIES

**السؤال الذي تطرحه اللجنة · The judges' question:** "Your idea touches insurance. How does it fit with NPHIES?"

## الفكرة · The idea
«نفيس» هي المنصة الوطنية لتبادل المعلومات الصحية التأمينية، ويشرف عليها مجلس الضمان الصحي. تمر عبرها معاملات التأمين بين مقدمي الخدمة وشركات التأمين: **التحقق من الأهلية، والموافقة المسبقة، والمطالبات**، وتعتمد معيار HL7 FHIR.
NPHIES is Saudi Arabia's national platform for health-insurance information exchange, overseen by the Council of Health Insurance (CHI). Insurance transactions between providers and payers flow through it, **eligibility checks, prior authorization and claims**, built on the HL7 FHIR standard.

## متى يهمك · When it matters to you
| فكرتك · Your idea | علاقتها بنفيس · NPHIES relevance |
|---|---|
| يعرض للمريض هل الخدمة مغطاة · Shows if a service is covered | تعتمد على التحقق من الأهلية · Relies on eligibility |
| يسرّع الموافقات المسبقة · Speeds up prior authorization | جوهر عمل نفيس؛ ابنِ فوقها لا بجانبها · Core NPHIES flow: build on it, not around it |
| يقلل رفض المطالبات · Reduces claim rejections | يحتاج فهم أسباب الرفض في نفيس · Needs NPHIES rejection reasons |
| تطبيق صحة نفسية أو تذكير أدوية · Mental health or reminders | غالبًا لا علاقة له · Usually not relevant |

## في الهاكاثون · At the hackathon
- لن تتصل بنفيس الحقيقية؛ الربط يتطلب اعتمادًا رسميًا. صمّم التجربة **كأنها** متصلة، واذكر ذلك بوضوح. · You won't connect to live NPHIES (integration needs formal onboarding). Design the experience as if connected, and say so.
- قل في العرض: «نستخدم بيانات الأهلية والموافقات من نفيس عبر مقدم الخدمة المعتمد.» · Say: *we use eligibility and authorization data from NPHIES via an accredited provider.*
- للفرق التقنية: تعلّم موارد FHIR الأساسية (Coverage, CoverageEligibilityRequest, Claim) مع بيانات اصطناعية. · For coders: learn the core FHIR resources with synthetic data.

## المصادر · Sources
- NPHIES official site and guides: [nphies.sa](https://nphies.sa)
- Council of Health Insurance: [chi.gov.sa](https://www.chi.gov.sa)
- HL7 FHIR R4: [hl7.org/fhir/R4](https://hl7.org/fhir/R4/)

> إرشاد عام؛ مواصفات الربط الرسمية في دليل نفيس فقط. · General guidance; official integration specs are in the NPHIES guide only.
