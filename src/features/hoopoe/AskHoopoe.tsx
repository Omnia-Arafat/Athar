"use client";

import type { Dictionary } from "@/content";
import type { Site } from "@/data/types";

import styles from "./AskHoopoe.module.css";
import { useHoopoe } from "./Hoopoe";

export function AskHoopoe({ t, site, color }: { t: Dictionary["sites"]; site: Site; color?: string }) {
  const { explain } = useHoopoe();
  return (
    <button
      className={styles.ask}
      style={{ "--ask": color }}
      type="button"
      aria-label={`${t.ask} ${site.name}`}
      onClick={(e) => explain(e.currentTarget, site.name, site.about)}
    >
      <span aria-hidden="true">{t.askMark}</span>
    </button>
  );
}
