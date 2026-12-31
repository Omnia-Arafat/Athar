import Link from "next/link";
import type { ReactNode } from "react";

import { Logo } from "@/components/ui/Logo";
import type { Dictionary } from "@/content";
import { pathFor, type Locale } from "@/i18n/config";

import { ComfortMenu } from "./ComfortMenu";
import { GuideSwitch } from "./GuideSwitch";
import { LocaleSwitch } from "./LocaleSwitch";
import styles from "./SiteHeader.module.css";

export function SiteHeader({ locale, t, page }: { locale: Locale; t: Dictionary; page: "home" | "why" }) {
  const home = pathFor(locale);
  const link = (href: string, text: ReactNode, room?: "wide" | "roomy") => (
    <Link className={`line-link ${room ? styles[room] : ""}`} href={href}>
      {text}
    </Link>
  );
  return (
    <header className={styles.header}>
      <Link className={styles.home} href={home} aria-label={t.nav.home}>
        <Logo locale={locale} className={styles.logo} />
      </Link>
      <nav className={styles.nav} aria-label={t.nav.page}>
        {page === "home" ? (
          <>
            {link("#sites", t.nav.sites, "wide")}
            {link("#journey", t.nav.journey, "wide")}
            {link("#tree", t.nav.tree, "wide")}
            {link(pathFor(locale, "/why"), t.nav.why)}
          </>
        ) : (
          <>
            {link(`${home}#sites`, t.nav.sites, "roomy")}
            {link("#join", t.nav.join)}
          </>
        )}
        <LocaleSwitch locale={locale} t={t.nav} page={page} />
        {page === "home" && (
          <span className={styles.switch}>
            <GuideSwitch t={t.hoopoe} />
          </span>
        )}
        <ComfortMenu t={t.comfort} guide={page === "home" ? t.hoopoe : null} />
      </nav>
    </header>
  );
}
