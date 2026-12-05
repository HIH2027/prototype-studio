import type { AppSpec } from "./spec";

/** A hand-written spec used to exercise every block type without calling the model (?demo=1). */
export const DEMO_SPEC: AppSpec = {
  name: "دوائي",
  tagline: "تذكير بسيط بالأدوية، وطمأنينة للعائلة",
  lang: "ar",
  theme: "navy",
  style: "warm",
  icon: "pill",
  audience: "كبار السن الذين يتناولون أكثر من دواء، وأبناؤهم",
  problem: "ينسى كثير من كبار السن جرعات أدويتهم، ولا يعرف الأبناء إلا بعد أن تسوء الحالة.",
  solution: "تذكير واضح بالصوت والصورة لكل جرعة، وتنبيه فوري لأحد أفراد العائلة عند فوات الجرعة.",
  screens: [
    {
      id: "home",
      title: "صباح الخير، أبو خالد",
      label: "الرئيسية",
      tab: "home",
      blocks: [
        { type: "hero", icon: "pill", eyebrow: "الجرعة التالية بعد 20 دقيقة", title: "ميتفورمين 500 ملغ", body: "حبة واحدة مع الفطور" },
        { type: "button", label: "أخذت الجرعة", icon: "check", to: "taken", style: "primary" },
        {
          type: "stats",
          items: [
            { label: "التزام هذا الأسبوع", value: "92", unit: "%", status: "good" },
            { label: "جرعات اليوم", value: "2/4" },
          ],
        },
        {
          type: "list",
          title: "أدوية اليوم",
          items: [
            { title: "ميتفورمين 500 ملغ", meta: "8:00 صباحًا · مع الأكل", icon: "pill", status: "good" },
            { title: "أملوديبين 5 ملغ", meta: "9:00 صباحًا", icon: "heart", status: "good" },
            { title: "ميتفورمين 500 ملغ", meta: "8:00 مساءً · مع الأكل", icon: "pill", badge: "قادم" },
            { title: "أتورفاستاتين 20 ملغ", meta: "10:00 مساءً", icon: "moon", badge: "قادم" },
          ],
        },
      ],
    },
    {
      id: "taken",
      title: "تم تسجيل الجرعة",
      blocks: [
        { type: "alert", status: "good", title: "أحسنت! سُجّلت جرعة الصباح", body: "أرسلنا لخالد إشعارًا بأنك أخذت دواءك." },
        { type: "field", label: "كيف تشعر الآن؟", input: "choice", options: ["بخير", "دوخة خفيفة", "غثيان", "غير ذلك"] },
        { type: "field", label: "قراءة السكر (اختياري)", input: "number", placeholder: "مثال: 120", unit: "ملغ/دل" },
        { type: "button", label: "حفظ والعودة", to: "home", style: "secondary" },
      ],
    },
    {
      id: "history",
      title: "سجل الالتزام",
      label: "السجل",
      tab: "chart",
      blocks: [
        {
          type: "chart",
          title: "نسبة الالتزام اليومية",
          kind: "bar",
          unit: "%",
          points: [
            { label: "سبت", value: 100 },
            { label: "أحد", value: 75 },
            { label: "اثنين", value: 100 },
            { label: "ثلاثاء", value: 100 },
            { label: "أربعاء", value: 50 },
            { label: "خميس", value: 100 },
            { label: "جمعة", value: 92 },
          ],
          target: 80,
        },
        { type: "alert", status: "warning", title: "فاتت جرعتان يوم الأربعاء", body: "جرعة المساء من الميتفورمين والأتورفاستاتين." },
        {
          type: "chart",
          title: "سكر الصيام",
          kind: "line",
          unit: "ملغ/دل",
          points: [
            { label: "1", value: 148 },
            { label: "2", value: 139 },
            { label: "3", value: 142 },
            { label: "4", value: 131 },
            { label: "5", value: 126 },
            { label: "6", value: 122 },
          ],
          target: 130,
        },
        { type: "button", label: "شارك التقرير مع الطبيب", icon: "file", style: "primary", to: "doctor" },
      ],
    },
    {
      id: "family",
      title: "العائلة",
      label: "العائلة",
      tab: "users",
      blocks: [
        { type: "profile", name: "خالد عبدالله", meta: "الابن · يتلقى التنبيهات", initials: "خ" },
        { type: "toggles", items: [{ label: "تنبيه عند فوات جرعة", on: true }, { label: "ملخص أسبوعي", on: true }, { label: "تنبيه عند قراءة سكر مرتفعة", on: false }] },
        { type: "progress", label: "مخزون الميتفورمين", value: 22, caption: "يكفي 6 أيام تقريبًا" },
        {
          type: "places",
          title: "صيدليات قريبة",
          items: [
            { name: "صيدلية الحي", meta: "مفتوحة حتى 12 ليلًا", distance: "0.8 كم" },
            { name: "صيدلية الشفاء المناوبة", meta: "مفتوحة 24 ساعة", distance: "1.4 كم" },
          ],
        },
      ],
    },
    {
      id: "doctor",
      title: "رسالة للطبيب",
      blocks: [
        {
          type: "chat",
          messages: [
            { from: "bot", text: "مرحبًا، سأرسل تقرير الالتزام لعيادة د. سارة. هل تريد إضافة ملاحظة؟" },
            { from: "user", text: "أشعر بدوخة بعد دواء الضغط أحيانًا" },
            { from: "bot", text: "أضفتها للتقرير. لو كانت الدوخة شديدة أو مع ألم في الصدر، اتصل بالإسعاف 997 فورًا." },
          ],
          replies: ["أرسل التقرير", "احجز موعدًا"],
        },
        {
          type: "steps",
          title: "حالة التقرير",
          items: [
            { title: "تجهيز التقرير", done: true },
            { title: "إرسال للعيادة", meta: "خلال دقائق", done: true },
            { title: "مراجعة الطبيب", meta: "عادة خلال يومين" },
          ],
        },
        {
          type: "choices",
          label: "ماذا تريد بعد ذلك؟",
          items: [
            { title: "موعد حضوري", meta: "أقرب موعد الأحد", icon: "calendar" },
            { title: "استشارة مرئية", meta: "15 دقيقة", icon: "video" },
          ],
        },
      ],
    },
  ],
};
