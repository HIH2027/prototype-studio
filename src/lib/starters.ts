import type { IconName } from "./spec";

export type Starter = {
  id: string;
  icon: IconName;
  title: { ar: string; en: string };
  prompt: { ar: string; en: string };
};

export const STARTERS: Starter[] = [
  {
    id: "meds",
    icon: "pill",
    title: { ar: "تذكير الأدوية", en: "Medication reminders" },
    prompt: {
      ar: "تطبيق لكبار السن يذكّرهم بمواعيد أدويتهم بصوت وخط واضح، ولو فاتت جرعة يرسل تنبيهًا لأحد أفراد العائلة، ويعرض سجل الالتزام للطبيب.",
      en: "An app for older adults that reminds them of their medicines with clear text and voice, alerts a family member when a dose is missed, and shows adherence history to the doctor.",
    },
  },
  {
    id: "maternal",
    icon: "baby",
    title: { ar: "متابعة الحمل", en: "Pregnancy follow-up" },
    prompt: {
      ar: "تطبيق للحوامل يتابع أسابيع الحمل ومواعيد الزيارات والتحاليل، ويعلّم علامات الخطر التي تستدعي الذهاب للطوارئ فورًا.",
      en: "An app for pregnant women that tracks pregnancy weeks, visit and lab appointments, and teaches the warning signs that need emergency care right away.",
    },
  },
  {
    id: "triage",
    icon: "stethoscope",
    title: { ar: "فرز الأعراض", en: "Symptom triage" },
    prompt: {
      ar: "مساعد محادثة يسأل المريض عن أعراضه ويوجّهه للمكان المناسب: رعاية منزلية، أو مركز صحي، أو طوارئ، مع زر اتصال سريع بالإسعاف.",
      en: "A chat assistant that asks about symptoms and points the patient to the right place: home care, a primary care clinic, or the emergency department, with a quick call-an-ambulance button.",
    },
  },
  {
    id: "queue",
    icon: "clock",
    title: { ar: "طابور العيادة", en: "Clinic queue" },
    prompt: {
      ar: "تطبيق يحجز للمريض رقمًا في طابور العيادة الخارجية ويعرض كم شخصًا قبله والوقت المتوقع، وينبهه قبل دوره بعشر دقائق.",
      en: "An app that gives the patient a number in the outpatient clinic queue, shows how many people are ahead and the expected wait, and alerts them ten minutes before their turn.",
    },
  },
  {
    id: "mind",
    icon: "brain",
    title: { ar: "الصحة النفسية للطلاب", en: "Student mental health" },
    prompt: {
      ar: "تطبيق لطلاب الجامعة يسجل المزاج يوميًا بسؤال واحد، ويقترح تمارين تنفس قصيرة، ويوصل الطالب بمرشد الجامعة عند الحاجة بسرية.",
      en: "An app for university students that logs mood with one daily question, suggests short breathing exercises, and confidentially connects the student to a campus counsellor when needed.",
    },
  },
  {
    id: "hajj",
    icon: "kaaba",
    title: { ar: "رفيق الحاج الصحي", en: "Hajj health companion" },
    prompt: {
      ar: "تطبيق للحجاج متعدد اللغات ينبه من ضربات الشمس والجفاف حسب الحرارة، ويذكّر بشرب الماء، ويدل على أقرب مركز صحي في المشاعر.",
      en: "A multilingual app for Hajj pilgrims that warns about heat stroke and dehydration based on temperature, reminds them to drink water, and finds the nearest health centre at the holy sites.",
    },
  },
];
