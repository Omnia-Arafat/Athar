export const LOCALES = ["ar", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export type Direction = "rtl" | "ltr";

export const DEFAULT_LOCALE: Locale = "ar";
/** The language a visitor picked with the switcher; "/" opens in it. */
export const LOCALE_COOKIE = "athar-locale";

export const isLocale = (value: string): value is Locale => (LOCALES as readonly string[]).includes(value);
export const directionOf = (locale: Locale): Direction => (locale === "ar" ? "rtl" : "ltr");
export const otherLocale = (locale: Locale): Locale => (locale === "ar" ? "en" : "ar");
export const pathFor = (locale: Locale, path = "") => `/${locale}${path}`;

/** The first supported language in an Accept-Language header, or the default. */
export function preferredLocale(header: string | null | undefined): Locale {
  const wanted = (header ?? "")
    .split(",")
    .map((part) => {
      const [tag = "", ...params] = part.trim().split(";");
      const q = params.find((p) => p.trim().startsWith("q="));
      return { code: tag.slice(0, 2).toLowerCase(), q: q ? Number(q.trim().slice(2)) || 0 : 1 };
    })
    .sort((a, b) => b.q - a.q);
  return wanted.map((w) => w.code).find(isLocale) ?? DEFAULT_LOCALE;
}

/** Numbers as the page's readers write them. */
export const formatNumber = (value: number, locale: Locale) =>
  locale === "ar" ? String(value).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]!) : String(value);
