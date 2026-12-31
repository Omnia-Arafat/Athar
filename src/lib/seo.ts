import type { Metadata } from "next";

import { siteUrl } from "@/config/site";
import type { Dictionary } from "@/content";
import type { Site } from "@/data/types";
import { DEFAULT_LOCALE, LOCALES, pathFor, type Locale } from "@/i18n/config";

/** Title, description, both languages of the page, and the card shown when it is shared. */
export function pageMetadata(locale: Locale, t: Dictionary, page: "home" | "why"): Metadata {
  const path = page === "why" ? "/why" : "";
  const title = page === "why" ? t.meta.whyTitle : t.meta.title;
  const description = page === "why" ? t.meta.whyDescription : t.meta.description;
  return {
    title: page === "why" ? title : { absolute: title },
    description,
    alternates: {
      canonical: pathFor(locale, path),
      languages: {
        ...Object.fromEntries(LOCALES.map((l) => [l, pathFor(l, path)])),
        "x-default": pathFor(DEFAULT_LOCALE, path),
      },
    },
    openGraph: {
      type: "website",
      siteName: t.meta.name,
      title,
      description,
      url: pathFor(locale, path),
      locale: locale === "ar" ? "ar_EG" : "en_US",
      alternateLocale: locale === "ar" ? "en_US" : "ar_EG",
      images: [{ url: `/icons/og-image-${locale}.png`, width: 1200, height: 630, alt: t.meta.ogAlt }],
    },
    twitter: { card: "summary_large_image", title, description, images: [`/icons/og-image-${locale}.png`] },
  };
}

/** What the home page is, for search engines: a site, and the list of what is open on its shelf. */
export function homeJsonLd(locale: Locale, t: Dictionary, sites: Site[]) {
  const url = new URL(pathFor(locale), siteUrl()).href;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${url}#website`,
        url,
        name: t.meta.name,
        description: t.meta.description,
        inLanguage: locale,
      },
      {
        "@type": "ItemList",
        name: t.nav.sites,
        itemListElement: sites
          .filter((s) => s.status === "live" && s.url)
          .map((s, i) => ({
            "@type": "ListItem",
            position: i + 1,
            item: {
              "@type": s.kind === "book" ? "WebApplication" : "EducationalOrganization",
              name: s.name,
              description: s.about,
              url: s.url,
              ...(s.kind === "book" && { applicationCategory: "EducationalApplication", inLanguage: locale }),
            },
          })),
      },
    ],
  };
}

/** `<` is escaped so that no text can close the script it is written in. */
export const jsonLdText = (data: object) => JSON.stringify(data).replace(/</g, "\\u003c");
