"use client";

import type { Dictionary } from "@/content";
import { LOCALE_COOKIE, otherLocale, pathFor, type Locale } from "@/i18n/config";

import styles from "./SiteHeader.module.css";

/** A plain link to the same page in the other language. The choice is remembered for the next visit to "/". */
export function LocaleSwitch({
  locale,
  t,
  page,
}: {
  locale: Locale;
  t: Dictionary["nav"];
  page: "home" | "why";
}) {
  const other = otherLocale(locale);
  const remember = () => {
    document.cookie = `${LOCALE_COOKIE}=${other}; path=/; max-age=31536000; samesite=lax`;
  };
  return (
    <a
      className={styles.pill}
      href={pathFor(other, page === "why" ? "/why" : "")}
      lang={other}
      hrefLang={other}
      aria-label={t.language}
      onClick={remember}
    >
      <span className={styles.long}>{t.languageLong}</span>
      <span className={styles.short}>{t.languageShort}</span>
    </a>
  );
}
