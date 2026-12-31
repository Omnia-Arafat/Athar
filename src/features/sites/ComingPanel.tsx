import type { Dictionary } from "@/content";
import type { Site } from "@/data/types";

import { SiteObject } from "./SiteObject";
import styles from "./Sites.module.css";

/** The stage of a site that has no demo of its own: what is coming, or any new site until it gets a panel. */
export function ComingPanel({ site, t }: { site: Site; t: Dictionary["sites"] }) {
  const live = site.status === "live" && site.url;
  return (
    <article
      className={`night ${styles.coming}`}
      aria-label={site.name}
      style={{ background: `color-mix(in srgb, ${site.colors.cover} 52%, #14100d)` }}
    >
      <div className={styles.comingObject}>
        <SiteObject site={site} place="stage" />
      </div>
      <div className={styles.comingWords}>
        <h3>{site.name}</h3>
        <p>{live ? site.about : t.soonText[site.kind]}</p>
        {live ? (
          <a className={styles.note} href={site.url!} target="_blank" rel="noopener">
            {t.visit}
          </a>
        ) : (
          <p className={styles.note}>{t.soonNote}</p>
        )}
      </div>
    </article>
  );
}
