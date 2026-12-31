import type { MetadataRoute } from "next";

import { siteUrl } from "@/config/site";
import { LOCALES, pathFor } from "@/i18n/config";

export default function sitemap(): MetadataRoute.Sitemap {
  const at = (path: string) => new URL(path, siteUrl()).href;
  return ["", "/why"].flatMap((page) =>
    LOCALES.map((locale) => ({
      url: at(pathFor(locale, page)),
      changeFrequency: "monthly" as const,
      priority: page ? 0.7 : 1,
      alternates: { languages: Object.fromEntries(LOCALES.map((l) => [l, at(pathFor(l, page))])) },
    })),
  );
}
