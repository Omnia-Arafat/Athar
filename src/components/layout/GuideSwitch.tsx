"use client";

import type { Dictionary } from "@/content";
import { setPreferences } from "@/lib/preferences";
import { usePreferences } from "@/lib/use-preferences";

import styles from "./GuideSwitch.module.css";

/** The hoopoe explains, or keeps quiet. When it is quiet its crest folds and its eye closes. */
export function GuideSwitch({ t, row = false }: { t: Dictionary["hoopoe"]; row?: boolean }) {
  const { guide } = usePreferences();
  return (
    <button
      className={`${styles.switch} ${row ? styles.row : ""}`}
      type="button"
      role="switch"
      aria-checked={guide}
      aria-label={t.switch}
      onClick={() => setPreferences({ guide: !guide })}
    >
      <span>{row ? t.switch : guide ? t.on : t.off}</span>
      <span className={styles.track}>
        <span className={styles.knob}>
          <svg aria-hidden="true" viewBox="0 0 52 52">
            {[-58, -34, -10, 14, 38].map((a) => (
              <g key={a} className={styles.crest} style={{ "--a": `${a}deg` }}>
                <path d="M31 30C27.500 22 28 14 31 8c3 6 3.500 14 0 22z" fill="#E8894A" />
                <path d="M29 13.500C29.500 11 30.200 9.500 31 8c.8 1.500 1.500 3 2 5.500z" fill="#1B1612" />
              </g>
            ))}
            <path d="M17 33C10 33 5 36 1 42c6-4 11-5 17-4z" fill="#3A2E28" />
            <circle cx="25" cy="33" r="10.500" fill="#F09A5C" />
            <circle className={styles.eye} cx="22" cy="31" r="2.600" fill="#1B1612" />
          </svg>
        </span>
      </span>
    </button>
  );
}
