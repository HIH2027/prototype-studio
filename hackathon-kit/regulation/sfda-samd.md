# البرمجيات كجهاز طبي (SFDA) · Software as a Medical Device

**السؤال الذي تطرحه اللجنة · The judges' question:** "Is your app a medical device, and do you know what that means?"

## الفكرة في سطرين · In two lines
الهيئة العامة للغذاء والدواء تعدّ البرمجية «جهازًا طبيًا» (SaMD) إذا كان لها **غرض طبي** بذاتها: تشخيص، أو علاج، أو مراقبة، أو التنبؤ بمرض، دون أن تكون جزءًا من جهاز طبي مادي. وتتبنى الهيئة تعريف المنتدى الدولي لمنظمي الأجهزة الطبية (IMDRF).
The Saudi Food and Drug Authority (SFDA) treats software as a medical device when it has a **medical purpose** of its own (diagnosis, treatment, monitoring, prediction) without being part of a hardware device. SFDA follows the IMDRF definition.

## هل تطبيقك جهاز طبي؟ · Is your app a medical device?
| غالبًا ليس جهازًا طبيًا · Usually not a device | غالبًا جهاز طبي · Usually a device |
|---|---|
| تذكير بمواعيد الأدوية كما وصفها الطبيب · Reminders for a prescription as written | يحسب جرعة الدواء أو يعدّلها · Calculates or adjusts a dose |
| حجز مواعيد وطوابير · Booking and queues | يقرأ صورة أو تخطيط قلب ويقترح تشخيصًا · Reads an image/ECG and suggests a diagnosis |
| محتوى توعوي عام · General health education | يصنّف شدة الأعراض ويقرر المسار (فرز) · Triages symptoms and decides the path |
| سجل يدوي للقراءات دون تفسير · A plain log of readings, no interpretation | ينبّه بخطر بناءً على قراءات المريض · Flags risk from the patient's readings |

القاعدة: كلما **فسّر** تطبيقك بيانات المريض أو **أوصى** بقرار سريري، اقترب من تصنيف الجهاز الطبي.
Rule of thumb: the more your app **interprets** patient data or **recommends** a clinical decision, the closer it is to being a medical device.

## ماذا تقول في العرض · What to say in your pitch
- «تطبيقنا في هذه المرحلة أداة دعم، لا يشخّص ولا يحدد جرعات.» · *Our MVP supports care; it doesn't diagnose or dose.*
- أو إن كان جهازًا طبيًا · or, if it is one: «ندرك أنه جهاز طبي وفق إرشادات الهيئة، وخطتنا: تحديد فئة الخطورة، ونظام جودة، ودليل سريري، ثم التسجيل لدى الهيئة.» · *We know it's SaMD under SFDA guidance; our path is risk classification → quality system → clinical evidence → SFDA registration.*

## في النموذج الأولي · In your prototype
- صِغ النتائج كإرشاد («قد تحتاج…»، «راجع طبيبك») لا كتشخيص. · Phrase outputs as guidance, not diagnosis.
- ضع مسار تصعيد واضحًا عند الخطر (الهلال الأحمر 997). · Show a clear escalation path (997).
- استخدم **فحص السلامة** في استوديو النماذج قبل العرض. · Run the studio's **Safety check** before pitching.

## المصادر الرسمية · Official sources
- SFDA, *Guidance on Software as a Medical Device*, MDS-G027: [sfda.gov.sa](https://www.sfda.gov.sa/sites/default/files/2025-08/MDS-G027.pdf)
- SFDA, IMDRF SaMD principles, MDS-G023: [sfda.gov.sa](https://www.sfda.gov.sa/sites/default/files/2026-11/MDS-G023%20%28V.2%29.pdf)

> إرشاد عام وليس استشارة تنظيمية؛ راجع أحدث إصدار من إرشادات الهيئة. · General guidance, not regulatory advice; check the latest SFDA version.
