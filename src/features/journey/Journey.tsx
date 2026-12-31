"use client";

import { useEffect, useRef, useState } from "react";

import type { Dictionary } from "@/content";
import { formatNumber, type Locale } from "@/i18n/config";
import { isStill } from "@/lib/preferences";

import { FISH, Star } from "../nur/shapes";
import styles from "./Journey.module.css";

const PAGE = ["رَكَعَ", "كَتَبَ", "جَلَسَ", "زَرَعَ", "فَتَحَ", "سَجَدَ"];
const split = (word: string) => word.match(/.[\u064B-\u0652]*/gu)!;
const [K, T, B] = split("كَتَبَ");

/** One word, "كَتَبَ", leaves its page: letters, then a card, then a fish. It follows the scroll until a step is picked. */
export function Journey({ t, locale }: { t: Dictionary["journey"]; locale: Locale }) {
  const [step, setStep] = useState(0);
  const picked = useRef(false);
  const section = useRef<HTMLElement>(null);
  const pick = (i: number) => {
    picked.current = true;
    setStep(i);
  };
  useEffect(() => {
    const follow = () => {
      if (picked.current || !section.current || isStill()) return;
      const r = section.current.getBoundingClientRect();
      const k = (innerHeight - r.top) / (innerHeight * 0.5 + r.height * 0.5);
      setStep(k > 1.1 ? 3 : k > 0.95 ? 2 : k > 0.78 ? 1 : 0);
    };
    // What floats in the scene floats, and the scroll is followed, only while someone can see it.
    const scene = section.current!;
    const seen = new IntersectionObserver((e) => {
      const visible = e.at(-1)?.isIntersecting ?? false;
      scene.toggleAttribute("data-seen", visible);
      follow();
      if (visible) addEventListener("scroll", follow, { passive: true });
      else removeEventListener("scroll", follow);
    });
    seen.observe(scene);
    return () => {
      seen.disconnect();
      removeEventListener("scroll", follow);
    };
  }, []);
  return (
    <section
      ref={section}
      id="journey"
      className={styles.section}
      data-stop="journey"
      aria-labelledby="journey-title"
    >
      <svg className={styles.top} aria-hidden="true" viewBox="0 0 1440 90" preserveAspectRatio="none">
        <path
          d="M0 0H1440V34C1290 84 1130 88 930 56 690 18 480 12 250 50 150 66 70 66 0 52z"
          fill="var(--sand-light)"
        />
      </svg>
      <div className={styles.row}>
        <div className={styles.words}>
          <h2 id="journey-title" className="display">
            {t.title}
          </h2>
          <p className={styles.lead}>{t.lead}</p>
          <ol className={styles.steps}>
            {t.steps.map(({ title, text }, i) => (
              <li key={title}>
                <button
                  className={styles.step}
                  type="button"
                  aria-pressed={step === i}
                  onClick={() => pick(i)}
                  onPointerEnter={(e) => e.pointerType === "mouse" && pick(i)}
                >
                  <span className={styles.number} aria-hidden="true">
                    {formatNumber(i + 1, locale)}
                  </span>
                  <span>
                    <strong>{title}</strong>
                    <span>{text}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div className={styles.scene} data-step={step} role="img" aria-label={t.scene} dir="rtl" lang="ar">
          <div className={styles.world}>
            <i className={styles.shadow} />
            <i className={`${styles.under} ${styles.u3}`} />
            <i className={`${styles.under} ${styles.u2}`} />
            <i className={`${styles.under} ${styles.u1}`} />
            <div className={styles.page}>
              <span className={styles.tag}>حركة الفتح</span>
              <div className={styles.grid}>
                {PAGE.map((word, i) => (
                  <span key={word} className={i === 1 ? styles.hit : undefined}>
                    {split(word).map((letter, k) => (
                      <b key={k}>{letter}</b>
                    ))}
                  </span>
                ))}
              </div>
            </div>
            {[K, T, B].map((letter, i) => (
              <div key={letter} className={`${styles.thing} ${styles.letter} ${styles[`l${i + 1}`]}`}>
                <b>{letter}</b>
              </div>
            ))}
            <div className={`${styles.thing} ${styles.card}`}>
              <b>
                <span>{K}</span>
                <span>{T}</span>
                <span>{B}</span>
              </b>
            </div>
            <div className={`${styles.thing} ${styles.fish}`}>
              <b>
                <svg viewBox="0 0 124 60" width="230" height="112" overflow="visible">
                  <path d={FISH.body} transform="translate(0 9)" fill="rgb(11 37 48 / 0.2)" />
                  <path d={FISH.tail} fill="#E07BAA" />
                  <path d={FISH.fins} fill="#E07BAA" />
                  <path d={FISH.body} fill="#F9A3CD" />
                  <path d={FISH.shine} fill="#fff" opacity=".5" />
                  <circle cx="106" cy="25" r="5.500" fill="#fff" />
                  <circle cx="107.500" cy="25" r="2.800" fill="#1E1B1A" />
                </svg>
                <em>كَتَبَ</em>
              </b>
            </div>
            {[1, 2, 3].map((i) => (
              <div key={i} className={`${styles.thing} ${styles.star} ${styles[`s${i}`]}`}>
                <b>
                  <Star size={44} />
                </b>
              </div>
            ))}
          </div>
        </div>
      </div>
      <svg className={styles.bottom} aria-hidden="true" viewBox="0 0 1440 120" preserveAspectRatio="none">
        <path d="M0 70C190 18 400 14 640 58s470 52 800-22V120H0z" fill="#5C8188" />
        <path d="M0 104C260 60 470 66 720 88s480 26 720-22V120H0z" fill="#0B2530" />
      </svg>
    </section>
  );
}
