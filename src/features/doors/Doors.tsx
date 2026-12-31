"use client";

import { useState } from "react";

import type { Dictionary } from "@/content";
import { SCRIPTURE } from "@/content/scripture";
import { SITE_KINDS, type SiteKind } from "@/data/types";
import { SiteObject } from "@/features/sites/SiteObject";
import { useShelf } from "@/features/sites/shelf-context";
import { isStill } from "@/lib/preferences";

import styles from "./Doors.module.css";

const COLORS: Record<SiteKind, string> = { book: "#6B2A12", circle: "#0F3E4A", academy: "#4A3520" };

/** The end of the page: a hadith, then a door for each kind of site. A door opens, and leads back to the shelf. */
export function Doors({ t }: { t: Dictionary["doors"] }) {
  const { sites, seek } = useShelf();
  const [opened, setOpened] = useState<SiteKind | null>(null);
  const [before, mark, after] = SCRIPTURE.threeDeeds;
  const meaning = t.hadith.meaning;
  const enter = (kind: SiteKind) => {
    setOpened(kind);
    setTimeout(
      () => {
        seek(kind);
        setTimeout(() => setOpened(null), 900);
      },
      isStill() ? 0 : 650,
    );
  };
  return (
    <section className={styles.section} data-stop="doors" aria-labelledby="doors-title">
      <figure className={styles.hadith}>
        <blockquote>
          <p dir="rtl" lang="ar" className={styles.arabic}>
            {before}
            <span className={styles.mark}>{mark}</span>
            {after}
          </p>
          {meaning[1] && (
            <p className={`meaning ${styles.meaning}`}>
              {meaning[0]}
              <span className={styles.mark}>{meaning[1]}</span>
              {meaning[2]}
            </p>
          )}
        </blockquote>
        <figcaption>{t.hadith.source}</figcaption>
      </figure>
      <h2 id="doors-title" className={`display ${styles.title}`}>
        {t.title}
      </h2>
      <div className={styles.doors}>
        {SITE_KINDS.map((kind) => (
          <button
            key={kind}
            className={styles.door}
            type="button"
            data-open={opened === kind}
            style={{ "--c": COLORS[kind] }}
            onClick={() => enter(kind)}
          >
            <span className={styles.wall}>
              <span className={styles.frame} />
              <span className={styles.inside}>
                <SiteObject site={sites.find((s) => s.kind === kind)!} place="door" />
              </span>
              <span className={`${styles.leaf} ${styles.a}`} />
              <span className={`${styles.leaf} ${styles.b}`} />
            </span>
            <span className={styles.sill} />
            <strong className="display">{t.items[kind].title}</strong>
            <small>{t.items[kind].text}</small>
          </button>
        ))}
      </div>
    </section>
  );
}
