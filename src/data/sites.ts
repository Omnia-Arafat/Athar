import type { SiteRecord } from "./types";

/**
 * The shelf, in order. To add a site, add its record here: it gets its place on the shelf, its stage, its door,
 * its entry in the API and in search results. A site with a demo of its own on the stage also needs a panel
 * (see `features/sites/panels.tsx`); without one it gets the general panel.
 */
export const SITES: SiteRecord[] = [
  {
    slug: "nur-al-bayan",
    kind: "book",
    status: "live",
    name: { ar: "نور البيان", en: "Nur al-Bayan" },
    about: {
      ar: "الكتاب كاملًا، ٩٥ صفحة كما طُبعت. الطفل يقرأ والمعلم يحكم، وكل كلمة يتعثّر فيها تعود إليه حتى يتقنها.",
      en: "“The light of clear speech”: the whole book, 95 pages exactly as printed. The child reads, the teacher judges, and every word that trips them up comes back until they master it.",
    },
    url: { ar: "https://nur-albayan.kamalyaser.com/ar", en: "https://nur-albayan.kamalyaser.com/en" },
    colors: { cover: "#4C1889", accent: "#FFE27A" },
  },
  {
    slug: "sohbah",
    kind: "circle",
    status: "live",
    name: { ar: "مقرأة صُحبة", en: "Sohbah" },
    about: {
      ar: "مقرأةٌ مجانية للطالبات، مع معلماتٍ في حلقاتٍ لايف. تسجّلين مرةً واحدة، ثم تدخلين باسمك ورقم هاتفك دون كلمة مرور.",
      en: "“Companionship”: a free maqra’a, or Quran circle, for female students, taught live by female teachers. You register once, then enter with your name and phone number, no password needed.",
    },
    url: { ar: "https://sohbah-ochre.vercel.app/ar/sohbah", en: "https://sohbah-ochre.vercel.app/en/sohbah" },
    colors: { cover: "#2E7D32", accent: "#F2C14E" },
    audience: { ar: "للطالبات", en: "Female students" },
    free: true,
  },
  {
    slug: "coming-book",
    kind: "book",
    status: "soon",
    name: { ar: "كتاب قادم", en: "Coming book" },
    about: { ar: "كتابٌ آخر في طريقه إلى الرفّ.", en: "Another book on its way to the shelf." },
    colors: { cover: "#1F5E57", accent: "#E8C77A" },
  },
  {
    slug: "coming-academy",
    kind: "academy",
    status: "soon",
    name: { ar: "أكاديمية قادمة", en: "Coming academy" },
    about: { ar: "أكاديميةٌ في طريقها إلى الرفّ.", en: "An academy on its way to the shelf." },
    colors: { cover: "#2F6E9E", accent: "#F2B365" },
  },
  {
    slug: "coming-circle",
    kind: "circle",
    status: "soon",
    name: { ar: "مقرأة قادمة", en: "Coming maqra’a" },
    about: {
      ar: "مقرأةٌ أخرى في طريقها إلى الرفّ.",
      en: "Another maqra’a (Quran circle) on its way to the shelf.",
    },
    colors: { cover: "#742640", accent: "#F0DDB6" },
  },
];
