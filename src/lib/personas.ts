import type { Lens } from "@/components/prototype/Phone";

export type Persona = {
  id: string;
  lens: Lens;
  name: { ar: string; en: string };
  brief: { ar: string; en: string };
  /** What the reviewer model is told about this person. */
  profile: string;
};

export const PERSONAS: Persona[] = [
  {
    id: "elder",
    lens: "lowvision",
    name: { ar: "أم خالد، 68", en: "Umm Khalid, 68" },
    brief: { ar: "سكري، ضعف نظر، تقرأ ببطء", en: "Diabetic, weak eyesight, reads slowly" },
    profile:
      "Umm Khalid, 68, Riyadh. Type 2 diabetes and hypertension, 5 daily medicines. Weak eyesight (cataract), reads Arabic slowly, unsure with smartphones, relies on her son. Gets anxious with medical words and long forms. Taps big obvious buttons only.",
  },
  {
    id: "student",
    lens: "none",
    name: { ar: "فهد، 21", en: "Fahad, 21" },
    brief: { ar: "طالب مشغول، يتجاهل أي خطوة زائدة", en: "Busy student, skips anything extra" },
    profile:
      "Fahad, 21, university student. Tech-savvy but impatient; abandons any flow that takes more than 3 taps or asks for data without a clear reason. Privacy-conscious about mental health and anything his family could see.",
  },
  {
    id: "pilgrim",
    lens: "large",
    name: { ar: "حاج من إندونيسيا", en: "Pilgrim from Indonesia" },
    brief: { ar: "لا يقرأ العربية، في زحام وحر", en: "Doesn’t read Arabic, in crowds and heat" },
    profile:
      "Pak Budi, 57, Hajj pilgrim from Indonesia. Reads Bahasa Indonesia and a little English, no Arabic. Outdoors in 45°C heat and dense crowds, phone in one hand, low battery, intermittent network. Needs icons, very short words, and one clear action.",
  },
  {
    id: "nurse",
    lens: "none",
    name: { ar: "ممرضة في الطوارئ", en: "ER nurse" },
    brief: { ar: "وقتها ثوانٍ، تتعامل مع حالات كثيرة", en: "Seconds per task, many patients" },
    profile:
      "Noura, 31, emergency department nurse on a 12-hour shift. Uses the app between patients with gloves on, seconds at a time. Needs information scannable at a glance, no typing, and clear escalation. Will not trust advice without a source or clear safety limits.",
  },
];
