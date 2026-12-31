"use client";

import { useEffect, useRef, useState } from "react";

import type { Quote } from "@/data/types";
import { EASE, play } from "@/lib/motion";
import { isStill } from "@/lib/preferences";

import styles from "./Hero.module.css";

const EVERY = 9000;

/** Verses and lines of poetry about what remains, in turn. They wait while someone rests on them, and never turn by
 *  themselves for a visitor who asked for stillness. */
export function Quotes({ quotes }: { quotes: Quote[] }) {
  const [index, setIndex] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const quote = quotes[index]!;
  useEffect(() => {
    let onScreen = true;
    const seen = new IntersectionObserver((e) => (onScreen = e.at(-1)?.isIntersecting ?? true));
    seen.observe(box.current!);
    const timer = setInterval(() => {
      const el = box.current;
      if (!el || !onScreen || document.hidden || isStill() || el.matches(":hover")) return;
      play(el, { opacity: [1, 0], transform: ["none", "translateY(-6px)"] }, { duration: 0.26 }, () => {
        setIndex((i) => (i + 1) % quotes.length);
        play(
          el,
          { opacity: [0, 1], transform: ["translateY(8px)", "none"] },
          { duration: 0.62, ease: EASE.out },
        );
      });
    }, EVERY);
    return () => {
      clearInterval(timer);
      seen.disconnect();
    };
  }, [quotes.length]);
  return (
    <div className={styles.calm}>
      <figure ref={box} className={styles.quote} data-title={quote.source} data-info={quote.info}>
        <blockquote style={{ margin: 0 }}>
          <p className={`${styles.words} ${styles[quote.style]}`} dir="rtl" lang="ar">
            {quote.text.map((part) => (
              <span key={part}>{part}</span>
            ))}
          </p>
          {quote.meaning && <p className={`meaning ${styles.quoteMeaning}`}>{quote.meaning}</p>}
        </blockquote>
        <figcaption className={styles.source}>{quote.source}</figcaption>
      </figure>
    </div>
  );
}
