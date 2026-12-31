import "server-only";

import { QUOTES } from "@/data/quotes";
import { SITES } from "@/data/sites";
import type { Quote, Site, SiteKind, SiteRecord } from "@/data/types";
import type { Locale } from "@/i18n/config";

/**
 * The one way to read the shelf and the quotes, for pages and for the API alike. The data is in the code today;
 * the functions are async so that a database can take its place without touching a page or a route.
 */
const toSite = (record: SiteRecord, locale: Locale): Site => ({
  slug: record.slug,
  kind: record.kind,
  status: record.status,
  colors: record.colors,
  name: record.name[locale],
  about: record.about[locale],
  url: record.url?.[locale] ?? null,
  audience: record.audience?.[locale] ?? null,
  free: record.free ?? null,
});

export async function listSites(locale: Locale, filter: { kind?: SiteKind; status?: Site["status"] } = {}) {
  return SITES.filter(
    (s) => (!filter.kind || s.kind === filter.kind) && (!filter.status || s.status === filter.status),
  ).map((s) => toSite(s, locale));
}

export async function getSite(slug: string, locale: Locale) {
  const record = SITES.find((s) => s.slug === slug);
  return record ? toSite(record, locale) : null;
}

export async function listQuotes(locale: Locale): Promise<Quote[]> {
  return QUOTES.map(({ id, style, text, source, info, meaning }) => ({
    id,
    style,
    text,
    source: source[locale],
    info: info[locale],
    meaning: locale === "ar" ? null : meaning,
  }));
}
