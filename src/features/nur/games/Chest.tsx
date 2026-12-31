"use client";

import { play } from "@/lib/motion";

import { useEffect, useRef, useState } from "react";

import { isStill } from "@/lib/preferences";

import { popIn, shake } from "../motion";
import { ColoredWord, WORDS } from "../words";
import styles from "./Games.module.css";
import { Score } from "./Score";
import type { GameProps } from "./types";

const COINS = [
  "#FFD24A",
  "#ED425B",
  "#3D68CA",
  "#25A792",
  "#DE5698",
  "#FFD24A",
  "#FFD24A",
  "#ED425B",
  "#3D68CA",
  "#25A792",
  "#DE5698",
  "#FFD24A",
];
/** The lid is a half barrel of six slats, lit from the front. */
const SLATS = [
  [75, 0.86],
  [45, 0.95],
  [15, 1.04],
  [-15, 1.13],
  [-45, 1.13],
  [-75, 1.13],
] as const;

/** Read the word correctly and the chest opens. Every third one holds a jewel. */
export function Chest({ t, score, onScore }: GameProps) {
  const chest = useRef<HTMLDivElement>(null);
  const coins = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  const [round, setRound] = useState(0);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState<string>(t.chest.start);
  useEffect(() => () => clearTimeout(timer.current), []);

  const unlock = () => {
    if (open) return;
    const gem = round % 3 === 2;
    setOpen(true);
    onScore(gem ? 20 : 10);
    setMessage(gem ? t.chest.gem : t.chest.coins);
    if (!isStill()) [...coins.current!.children].forEach(burst);
    timer.current = window.setTimeout(() => {
      setOpen(false);
      setRound((r) => r + 1);
      setMessage(t.chest.next);
      popIn(card.current);
    }, 2300);
  };
  return (
    <div className={`${styles.game} ${styles.two}`}>
      <div className={styles.half}>
        <div ref={chest} className={styles.chest} data-open={open} aria-hidden="true">
          <i className={`${styles.face} ${styles.back}`} />
          <i className={`${styles.face} ${styles.bottom}`} />
          <i className={`${styles.face} ${styles.side} ${styles.sideA}`} />
          <i className={`${styles.face} ${styles.side} ${styles.sideB}`} />
          <div ref={coins} className={styles.coins}>
            {COINS.map((color, i) => (
              <i
                key={i}
                style={{ background: color, borderRadius: "#ED425B#DE5698".includes(color) ? 4 : "50%" }}
              />
            ))}
          </div>
          <i className={`${styles.face} ${styles.front}`} />
          <div className={styles.lid}>
            <i className={`${styles.cap} ${styles.sideA}`} />
            <i className={`${styles.cap} ${styles.sideB}`} />
            {SLATS.map(([turn, light]) => (
              <i
                key={turn}
                className={styles.slat}
                style={{ transform: `rotateX(${turn}deg) translateZ(56px)`, filter: `brightness(${light})` }}
              />
            ))}
            <i className={styles.lock} />
          </div>
        </div>
      </div>
      <div className={`${styles.half} ${styles.column}`}>
        <Score t={t} score={score} />
        <div ref={card} className={styles.word} lang="ar">
          <span>
            <ColoredWord word={WORDS[round % WORDS.length]!} />
          </span>
        </div>
        <div className={styles.answers}>
          <button className={styles.yes} type="button" onClick={unlock}>
            {t.right}
          </button>
          <button className={styles.no} type="button" onClick={() => !open && shake(chest.current)}>
            {t.again}
          </button>
        </div>
        <p className={styles.message} aria-live="polite" dir="auto">
          {message}
        </p>
      </div>
    </div>
  );
}

function burst(coin: Element, i: number) {
  const x = (i - 5.5) * 24 + (i % 2) * 14;
  const y = -110 - ((i * 37) % 70);
  play(
    coin,
    {
      opacity: [0, 1, 1, 0],
      transform: [
        "translate3d(0,20px,0) rotateY(0deg) scale(.4)",
        `translate3d(${x * 0.2}px,${y * 0.3}px,10px) rotateY(100deg) scale(.6)`,
        `translate3d(${x * 0.8}px,${y}px,40px) rotateY(400deg) scale(1)`,
        `translate3d(${x * 1.25}px,90px,70px) rotateY(800deg) scale(1)`,
      ],
    },
    { duration: 1.5, delay: 0.26 + i * 0.028, times: [0, 0.12, 0.5, 1] },
  );
}
