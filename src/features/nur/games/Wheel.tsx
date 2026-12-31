"use client";

import { useEffect, useRef, useState } from "react";

import { clamp, mix } from "@/lib/engine/math";
import { addFrame } from "@/lib/engine/ticker";
import { isStill } from "@/lib/preferences";

import { popIn, shake } from "../motion";
import { WORDS } from "../words";
import styles from "./Games.module.css";
import { Score } from "./Score";
import type { GameProps } from "./types";

const COLORS = ["#FFE27A", "#9DE3EE", "#F3AEDD", "#C3EB9C", "#FFC59A", "#A6EBDD", "#CDB6F2", "#FFB3BC"];
const at = (degrees: number, r: number) => {
  const a = (degrees * Math.PI) / 180;
  return `${(Math.sin(a) * r).toFixed(1)} ${(-Math.cos(a) * r).toFixed(1)}`;
};

/** The wheel stops on a word, the needle ticks over the pegs, and the teacher judges the reading. */
export function Wheel({ t, score, onScore }: GameProps) {
  const disc = useRef<SVGSVGElement>(null);
  const needle = useRef<SVGSVGElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const angle = useRef(0);
  const stop = useRef<(() => void) | null>(null);
  const [word, setWord] = useState(-1);
  const [phase, setPhase] = useState<"ready" | "spinning" | "reading">("ready");
  useEffect(() => () => stop.current?.(), []);

  const spin = () => {
    if (phase === "spinning") return;
    let next: number;
    do next = Math.floor(Math.random() * WORDS.length);
    while (next === word);
    const from = angle.current;
    const to = from + 1440 + ((((-next * 45 - from) % 360) + 360) % 360) + (Math.random() - 0.5) * 26;
    const seconds = isStill() ? 0.001 : 3.6;
    let k = 0;
    setPhase("spinning");
    stop.current = addFrame((_, dt) => {
      k = Math.min(1, k + dt / seconds);
      const a = mix(from, to, 1 - Math.pow(1 - k, 3.2));
      const speed = a - angle.current;
      angle.current = a;
      disc.current!.style.transform = `rotate(${a}deg)`;
      const peg = ((((a + 22.5) % 45) + 45) % 45) / 45;
      const push = k < 1 && !isStill() ? -clamp(speed * 5, 0, 26) * (peg < 0.45 ? 1 - peg / 0.45 : 0) : 0;
      needle.current!.style.transform = `rotate(${push.toFixed(1)}deg)`;
      if (k < 1) return;
      stop.current?.();
      stop.current = null;
      setWord(next);
      setPhase("reading");
      popIn(card.current);
    });
  };
  return (
    <div className={`${styles.game} ${styles.two}`}>
      <div className={styles.half}>
        <div className={styles.wheel}>
          <i className={styles.rim} aria-hidden="true" />
          <svg
            ref={disc}
            className={styles.disc}
            viewBox="-146 -146 292 292"
            role="img"
            aria-label={t.wheel.label}
          >
            <circle r="144" fill="#4C1889" />
            {WORDS.map((w, i) => (
              <g key={w}>
                <path
                  d={`M0 0L${at(i * 45 - 22.5, 140)}A140 140 0 0 1 ${at(i * 45 + 22.5, 140)}Z`}
                  fill={COLORS[i]}
                  stroke="#4C1889"
                  strokeWidth="2"
                />
                <text
                  transform={`rotate(${i * 45}) translate(0 -92)`}
                  textAnchor="middle"
                  className={styles.slice}
                >
                  {w}
                </text>
              </g>
            ))}
            {WORDS.map((w, i) => {
              const [cx, cy] = at(i * 45 + 22.5, 134).split(" ");
              return <circle key={w} cx={cx} cy={cy} r="5" fill="#fff" stroke="#4C1889" strokeWidth="2" />;
            })}
            <circle r="22" fill="#fff" stroke="#4C1889" strokeWidth="5" />
            <circle r="8" fill="#ED425B" />
          </svg>
          <svg
            ref={needle}
            className={styles.needle}
            aria-hidden="true"
            width="40"
            height="46"
            viewBox="0 0 40 46"
          >
            <path d="M20 44L4 10a17 17 0 0 1 32 0z" fill="#ED425B" stroke="#fff" strokeWidth="3" />
          </svg>
        </div>
      </div>
      <div className={`${styles.half} ${styles.column}`}>
        <Score t={t} score={score} />
        <div ref={card} className={styles.word} aria-live="polite" lang="ar">
          {phase === "spinning" ? "…" : word < 0 ? t.wheel.empty : WORDS[word]}
        </div>
        {phase === "reading" ? (
          <div className={styles.answers}>
            <button
              className={styles.yes}
              type="button"
              onClick={() => {
                onScore(10);
                setPhase("ready");
              }}
            >
              {t.right}
            </button>
            <button className={styles.no} type="button" onClick={() => shake(card.current)}>
              {t.again}
            </button>
          </div>
        ) : (
          <button className={styles.yes} type="button" aria-disabled={phase === "spinning"} onClick={spin}>
            {t.wheel.spin}
          </button>
        )}
      </div>
    </div>
  );
}
