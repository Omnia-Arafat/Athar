"use client";

import { useParams } from "next/navigation";

import { getDictionary, type Dictionary } from "@/content";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/i18n/config";

/** The language of the page, for the files Next renders without params: loading, error and not-found. */
export function useLocaleText(): { locale: Locale; t: Dictionary } {
  const { locale } = useParams<{ locale?: string }>();
  const known = locale && isLocale(locale) ? locale : DEFAULT_LOCALE;
  return { locale: known, t: getDictionary(known) };
}
