"use client";

import { useEffect, useRef, useState } from "react";

import { AskHoopoe } from "@/features/hoopoe/AskHoopoe";
import type { PanelProps } from "@/features/sites/panels";
import { fontReady } from "@/lib/engine/fonts";
import { useEngine } from "@/lib/engine/use-engine";

import styles from "./SohbahPanel.module.css";

/** A Quran circle, never a book: six seats around a mushaf, each telling one thing about Sohbah. */
export function SohbahPanel({ site, t }: PanelProps) {
  const s = t.sohbah;
  const [seat, setSeat] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useEngine(canvas, async () => {
    const labels = { teacher: s.teacher, seats: s.seats.map((x) => x.label) };
    const [{ CircleEngine }] = await Promise.all([
      import("./circle-engine"),
      fontReady("prose", labels.teacher),
    ]);
    if (!canvas.current) return null;
    const circle = new CircleEngine(canvas.current, labels, setSeat);
    circle.choose(seat);
    return circle;
  });
  useEffect(() => {
    engine.current?.choose(seat);
  }, [engine, seat]);
  return (
    <article className={styles.panel} aria-label={site.name}>
      <div className={styles.circle}>
        <canvas ref={canvas} role="img" aria-label={s.circle} />
      </div>
      <div className={`night ${styles.words}`}>
        <div className={styles.name}>
          <h3>{site.name}</h3>
          <AskHoopoe t={t.sites} site={site} color="#CDE8A9" />
        </div>
        <p className={styles.lead}>{s.lead}</p>
        <p className={styles.free}>{s.free}</p>
        <div className={styles.seats}>
          {s.seats.map(({ label }, i) => (
            <button
              key={label}
              className={styles.seat}
              type="button"
              aria-pressed={seat === i}
              onClick={() => setSeat(i)}
              onPointerEnter={() => setSeat(i)}
            >
              {label}
            </button>
          ))}
        </div>
        <p className={styles.text} aria-live="polite">
          {s.seats[seat]!.text}
        </p>
        <a className={styles.enter} href={site.url!} target="_blank" rel="noopener">
          {s.enter}
          <span className="sr-only"> ({t.sites.newTab})</span>
        </a>
      </div>
    </article>
  );
}
