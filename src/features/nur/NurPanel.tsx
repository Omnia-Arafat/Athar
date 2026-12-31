"use client";

import { useRef, useState } from "react";

import { AskHoopoe } from "@/features/hoopoe/AskHoopoe";
import type { PanelProps } from "@/features/sites/panels";
import { formatNumber } from "@/i18n/config";

import { Chest } from "./games/Chest";
import { Fishing } from "./games/Fishing";
import { Quiz } from "./games/Quiz";
import { ReadingCard } from "./games/ReadingCard";
import { Wheel } from "./games/Wheel";
import { WritingPad } from "./games/WritingPad";
import { NurBook, type BookHandle } from "./NurBook";
import styles from "./NurPanel.module.css";
import { ColoredWord, WORDS } from "./words";

/** The full games on Nur al-Bayan's own site, for the tabs that have one. */
const GAME_PATHS = ["/fishing", "/wheel", "/treasure"];

/** Nur al-Bayan is a book that answers back, so its stage is the book itself, with six things to do in it. */
export function NurPanel({ site, t, locale }: PanelProps) {
  const n = t.nur;
  const [tab, setTab] = useState(0);
  const [points, setPoints] = useState(0);
  const book = useRef<BookHandle>(null);
  const open = (i: number) => book.current?.turn(tab, i, () => setTab(i));
  const game = {
    t: n,
    score: formatNumber(points, locale),
    onScore: (more: number) => setPoints((p) => p + more),
  };
  const beside = [
    null,
    null,
    null,
    <ReadingCard key="card" t={n} locale={locale} />,
    <WritingPad key="pad" t={n} />,
    <Quiz key="quiz" t={n} />,
  ][tab];
  return (
    <article className={styles.panel} aria-label={site.name}>
      <div className={styles.words}>
        <div className={styles.name}>
          <h3>{site.name}</h3>
          <AskHoopoe t={t.sites} site={site} color="#E3D3F3" />
        </div>
        <p className={styles.lead}>{n.lead}</p>
        <div className={styles.tabs} role="group" aria-label={n.pages}>
          {n.tabs.map(({ label }, i) => (
            <button
              key={label}
              className={styles.tab}
              type="button"
              aria-pressed={tab === i}
              onClick={() => open(i)}
            >
              {label}
            </button>
          ))}
        </div>
        <p className={styles.text} aria-live="polite">
          {n.tabs[tab]!.text}
        </p>
        <a className={styles.enter} href={site.url!} target="_blank" rel="noopener">
          {n.enter}
          <span className="sr-only"> ({t.sites.newTab})</span>
        </a>
        <a
          className={styles.game}
          href={`${site.url}/games${GAME_PATHS[tab] ?? ""}`}
          target="_blank"
          rel="noopener"
        >
          {n.tabs[tab]!.go || n.allGames}
          <span className="sr-only"> ({t.sites.newTab})</span>
        </a>
      </div>
      <NurBook
        ref={book}
        page={tab}
        label={n.book}
        turnLabel={n.turn}
        onTurn={() => open((tab + 1) % n.tabs.length)}
      >
        {tab === 0 && <Fishing {...game} />}
        {tab === 1 && <Wheel {...game} />}
        {tab === 2 && <Chest {...game} />}
        {beside && (
          <>
            <div className={styles.printed} aria-hidden="true" lang="ar">
              <span className={styles.lesson}>حركة الفتح</span>
              <div className={styles.grid}>
                {WORDS.map((word) => (
                  <span key={word}>
                    <ColoredWord word={word} />
                  </span>
                ))}
              </div>
            </div>
            <div className={styles.beside}>{beside}</div>
          </>
        )}
      </NurBook>
    </article>
  );
}
