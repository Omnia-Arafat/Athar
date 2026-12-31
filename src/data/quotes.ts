import type { QuoteRecord } from "./types";

/** What the hero turns through. The Arabic is checked against the mushaf: never retype it. */
export const QUOTES: QuoteRecord[] = [
  {
    id: "ya-sin-12",
    style: "quran",
    text: ["﴿وَنَكْتُبُ مَا قَدَّمُوا۟ وَءَاثَٰرَهُمْ﴾"],
    source: { ar: "سورة يس · من الآية ١٢", en: "Surah Ya-Sin 36:12 · tr. Pickthall" },
    info: {
      ar: "ما يقدّمه الإنسان يُكتب، وما يتركه بعده يُكتب أيضًا. ومن هذه الآية اسم الموقع.",
      en: "What we do is written down, and so is what we leave behind. The site takes its name from this verse.",
    },
    meaning: "“We record that which they send before (them), and their footprints.”",
  },
  {
    id: "mutanabbi",
    style: "poetry",
    text: ["ذِكرُ الفتى عُمرُهُ الثاني وحاجتُهُ", "ما قاتَهُ وفُضولُ العيشِ أشغالُ"],
    source: { ar: "المتنبي", en: "Al-Mutanabbi" },
    info: {
      ar: "السيرة الطيبة عمرٌ ثانٍ، ويكفي المرءَ من الدنيا قوتُه، والباقي انشغال.",
      en: "A good name is a second life. Enough to live on is enough, and the rest just keeps us busy.",
    },
    meaning:
      "Remembrance is a man’s second life. He needs only what sustains him; the rest is mere busyness.",
  },
  {
    id: "ar-rad-17",
    style: "quran",
    text: ["﴿وَأَمَّا مَا يَنفَعُ ٱلنَّاسَ فَيَمْكُثُ فِى ٱلْأَرْضِ﴾"],
    source: { ar: "سورة الرعد · من الآية ١٧", en: "Surah ar-Ra‘d 13:17 · tr. Pickthall" },
    info: {
      ar: "الزَّبَد يذهب، والنافع يبقى. وهذا ميزان ما نختار أن نبنيه.",
      en: "The foam goes and what is useful stays. That is how we choose what to build.",
    },
    meaning: "“As for that which is of use to mankind, it remaineth in the earth.”",
  },
  {
    id: "old-verse",
    style: "poetry",
    text: ["تلكَ آثارُنا تدلُّ علينا", "فانظروا بعدَنا إلى الآثارِ"],
    source: { ar: "من سائر الشعر القديم", en: "Old Arabic verse" },
    info: { ar: "لا نصف أنفسنا، آثارُنا تصفنا.", en: "We do not describe ourselves. Our traces do." },
    meaning: "These are our traces, and they speak for us. When we are gone, look to the traces.",
  },
  {
    id: "ash-shuara-84",
    style: "quran",
    text: ["﴿وَٱجْعَل لِّى لِسَانَ صِدْقࣲ فِى ٱلْـَٔاخِرِينَ﴾"],
    source: { ar: "سورة الشعراء · الآية ٨٤", en: "Surah ash-Shu‘ara 26:84 · tr. Pickthall" },
    info: {
      ar: "دعاء إبراهيم عليه السلام أن يبقى ذكره الحسن فيمن يأتي بعده.",
      en: "The prayer of Abraham, peace be upon him, that his good name live on in those after him.",
    },
    meaning: "“And give unto me a good report in later generations.”",
  },
  {
    id: "athar",
    style: "display",
    text: ["امضِ خفيفًا، واترك أثرًا لا يمضي"],
    source: { ar: "أثر", en: "Athar" },
    info: {
      ar: "عبارتنا نحن. مرّر الماوس على الرمل، وسترى أثرك.",
      en: "This one is ours. Move across the sand and you will see your own trace.",
    },
    meaning: "Tread lightly, and leave a trace that does not fade.",
  },
];
