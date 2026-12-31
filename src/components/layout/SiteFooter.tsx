import { Logo } from "@/components/ui/Logo";
import type { Dictionary } from "@/content";
import type { Locale } from "@/i18n/config";

import { EmailIcon, WhatsAppIconLink } from "./ContactIcons";
import styles from "./SiteFooter.module.css";

/** `contact` is off where the page already ends with a way to write (the "Why Athar?" page). */
export function SiteFooter({
  locale,
  t,
  contact = true,
}: {
  locale: Locale;
  t: Dictionary;
  contact?: boolean;
}) {
  return (
    <footer className={`night ${styles.footer}`}>
      {contact && <div className={styles.wing} aria-hidden="true" />}
      <div className={`${styles.inner} ${contact ? styles.perch : ""}`}>
        <div>
          <span role="img" aria-label={t.meta.name}>
            <Logo locale={locale} night className={styles.logo} />
          </span>
          <p>{t.footer.motto}</p>
        </div>
        {contact && (
          <div className={styles.icons}>
            <WhatsAppIconLink t={t.contact} />
            <EmailIcon t={t.contact} />
          </div>
        )}
      </div>
    </footer>
  );
}
