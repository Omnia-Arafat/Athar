"use client";

import { useState } from "react";

import styles from "./Games.module.css";
import type { GameProps } from "./types";

const OPTIONS = ["حَبَسَ", "جَمَعَ", "جَلَسَ", "دَرَسَ"];
const ANSWER = 2;

/** The live lesson: the teacher asks everyone, and everyone answers on their own screen. */
export function Quiz({ t }: { t: GameProps["t"] }) {
  const [picked, setPicked] = useState(-1);
  return (
    <div className={styles.quiz}>
      <span className={styles.question} dir="auto">
        {t.quiz.ask}
      </span>
      <span className={`${styles.raised} ${styles.asked}`} lang="ar">
        {OPTIONS[ANSWER]}
      </span>
      <div className={styles.options} lang="ar">
        {OPTIONS.map((word, i) => (
          <button
            key={word}
            className={styles.option}
            type="button"
            data-answer={picked !== i ? undefined : i === ANSWER ? "right" : "wrong"}
            onClick={() => setPicked(i)}
          >
            {word}
          </button>
        ))}
      </div>
      <span className={styles.result} aria-live="polite" dir="auto">
        {picked < 0 ? "" : picked === ANSWER ? t.wellDone : t.again}
      </span>
    </div>
  );
}
