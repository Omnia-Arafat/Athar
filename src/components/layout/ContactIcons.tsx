import { Icon } from "@/components/ui/Icon";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { CONTACT, whatsappLink } from "@/config/site";
import type { Dictionary } from "@/content";

import styles from "./SiteFooter.module.css";

export function EmailIcon({ t }: { t: Dictionary["contact"] }) {
  return (
    <a className={styles.icon} href={`mailto:${CONTACT.email}`} aria-label={t.email} title={t.emailTitle}>
      <Icon name="mail" size={26} />
    </a>
  );
}

export function WhatsAppIconLink({ t }: { t: Dictionary["contact"] }) {
  return (
    <a
      className={styles.icon}
      href={whatsappLink()}
      target="_blank"
      rel="noopener"
      aria-label={t.whatsapp}
      title={t.whatsappTitle}
    >
      <WhatsAppIcon size={26} />
    </a>
  );
}
