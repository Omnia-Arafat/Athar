import type { Locale } from "@/i18n/config";

export const SITE_KINDS = ["book", "circle", "academy"] as const;
export type SiteKind = (typeof SITE_KINDS)[number];

type Localized<T = string> = Record<Locale, T>;

/** One site on the shelf, as it is kept. Adding a site to Athar is adding one of these to `sites.ts`. */
export interface SiteRecord {
  slug: string;
  kind: SiteKind;
  status: "live" | "soon";
  name: Localized;
  /** What the hoopoe says about it, and its description in search results and the API. */
  about: Localized;
  url?: Localized;
  /** The cover and the ornament of its object on the shelf. */
  colors: { cover: string; accent: string };
  /** Who it is for, when it is not for everyone. */
  audience?: Localized;
  free?: boolean;
}

/** The same site in one language: what pages and the API give out. */
export interface Site extends Pick<SiteRecord, "slug" | "kind" | "status" | "colors"> {
  name: string;
  about: string;
  url: string | null;
  audience: string | null;
  free: boolean | null;
}

export type QuoteStyle = "quran" | "poetry" | "display";

export interface QuoteRecord {
  id: string;
  style: QuoteStyle;
  /** Always Arabic: one part, or the two halves of a verse of poetry. */
  text: [string] | [string, string];
  source: Localized;
  info: Localized;
  /** The meaning, for readers of English. */
  meaning: string;
}

export interface Quote extends Pick<QuoteRecord, "id" | "style" | "text"> {
  source: string;
  info: string;
  meaning: string | null;
}
