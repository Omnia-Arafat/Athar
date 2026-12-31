"use client";

import { useRef, useState } from "react";

import { formatNumber, type Locale } from "@/i18n/config";
import { EASE, play } from "@/lib/motion";

import { shake } from "../motion";
import { Star } from "../shapes";
import { ColoredWord, WORDS } from "../words";
import styles from "./Games.module.css";
import type { GameProps } from "./types";

/** One word on a card. The child reads, the teacher judges, and three right answers in a row make three stars. */
export function ReadingCard({ t, locale }: { t: GameProps["t"]; locale: Locale }) {
  const card = useRef<HTMLSpanElement>(null);
  const leaving = useRef(false);
  const [stars, setStars] = useState(0);
  const [word, setWord] = useState(0);

  const right = () => {
    if (leaving.current) return;
    const next = () => {
      setStars((s) => (s >= 3 ? 1 : s + 1));
      setWord((w) => (w + 1) % WORDS.length);
    };
    const el = card.current!;
    leaving.current = true;
    play(
      el,
      { opacity: [1, 0], transform: ["none", "translateX(60px) rotate(8deg)"] },
      { duration: 0.24 },
      () => {
        leaving.current = false;
        next();
        play(
          el,
          { opacity: [0, 1], transform: ["translateX(-60px) rotate(-6deg)", "none"] },
          { duration: 0.38, ease: EASE.out },
        );
      },
    );
  };
  return (
    <div className={styles.reading}>
      <div className={styles.stars} role="img" aria-label={`${formatNumber(stars, locale)} ${t.card.stars}`}>
        {[0, 1, 2].map((i) => (
          <Star key={i} size={34} className={styles.star} on={i < stars} />
        ))}
      </div>
      <div className={`${styles.card} ${styles.raised}`} aria-live="polite">
        <span ref={card} className={styles.cardWord} lang="ar">
          <ColoredWord word={WORDS[word]!} />
        </span>
      </div>
      <div className={styles.answers}>
        <button className={`${styles.pill} ${styles.pillYes}`} type="button" onClick={right}>
          {t.right}
        </button>
        <button
          className={`${styles.pill} ${styles.pillNo}`}
          type="button"
          onClick={() => {
            setStars(0);
            shake(card.current);
          }}
        >
          {t.again}
        </button>
      </div>
    </div>
  );
}
