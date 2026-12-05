# نظام حماية البيانات الشخصية · Personal Data Protection Law (PDPL)

**السؤال الذي تطرحه اللجنة · The judges' question:** "What personal data do you collect, why, and where does it live?"

## الفكرة · The idea
نظام حماية البيانات الشخصية السعودي (تشرف عليه الهيئة السعودية للبيانات والذكاء الاصطناعي «سدايا») يحمي أي بيانات تحدد هوية شخص. **البيانات الصحية بيانات حساسة**، ولها ضوابط إضافية، وقيود أشد على نقلها خارج المملكة.
Saudi Arabia's PDPL (supervised by SDAIA) covers any data that identifies a person. **Health data is sensitive data**: it needs extra safeguards, and transferring it outside the Kingdom faces stricter conditions.

## خمس قواعد لتطبيقك · Five rules for your app
1. **اجمع الأقل · Collect the minimum.** لا تطلب رقم الهوية أو رقم التأمين إلا إن كان التطبيق لا يعمل بدونه. · Don't ask for a national ID or insurance number unless the app can't work without it.
2. **قل لماذا · Say why.** اشرح بجملة واضحة سبب كل معلومة تطلبها. · One clear sentence on why you need each item.
3. **اطلب الموافقة عند المشاركة · Ask before sharing.** أي مشاركة مع العائلة أو الطبيب تحتاج موافقة ظاهرة يمكن سحبها. · Sharing with family or a clinician needs visible consent the user can withdraw.
4. **احفظها داخل المملكة · Keep it in the Kingdom.** خطط لاستضافة البيانات الصحية داخل السعودية؛ النقل للخارج مقيّد. · Plan to host health data in Saudi Arabia; cross-border transfer is restricted.
5. **احذف ما لا تحتاجه · Delete what you don't need.** حدّد مدة الحفظ، وامنح المستخدم طريقة لحذف بياناته. · Set a retention period and let users delete their data.

## في النموذج الأولي · In your prototype
- أظهر شاشة الموافقة أو مفتاح المشاركة؛ اللجنة تلاحظ ذلك. · Show the consent screen or sharing toggle; judges notice.
- **لا تستخدم بيانات مرضى حقيقية أبدًا** في العرض. · **Never use real patient data** in a demo.
- قل في العرض: «نجمع X فقط لأجل Y، وتُحفظ داخل المملكة.» · Say: *we collect only X, for Y, stored in the Kingdom.*

## المصادر · Sources
- SDAIA, Personal Data Protection Law and its Implementing and Transfer Regulations: [sdaia.gov.sa](https://sdaia.gov.sa)
- Overview: [DLA Piper, Data Protection in Saudi Arabia](https://www.dlapiperdataprotection.com/index.html?c=SA&t=law) · [Chambers, Data Protection & Privacy 2026](https://chambers.com/practice-guides/guides/data-protection-privacy-2026/saudi-arabia/law-and-practice)
- Health-sector rules (Ministry of Health, National Health Information Center) may add requirements; check them for real products.

> إرشاد عام وليس استشارة قانونية. · General guidance, not legal advice.
