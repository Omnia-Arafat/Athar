"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";

import { runEngine } from "@/lib/engine/run";

import { FishingEngine, type Catch } from "../fishing-engine";
import { FISH } from "../shapes";
import { WORDS } from "../words";
import styles from "./Games.module.css";
import { Score } from "./Score";
import type { GameProps } from "./types";

const COLORS = ["#FFC94A", "#F9A3CD", "#8FE0CF", "#C4B0F5", "#FFA98C"];

export function Fishing({ t, score, onScore }: GameProps) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<FishingEngine | null>(null);
  const [{ target, event }, setCatch] = useState<{ target: number; event: Catch["event"] | "start" }>({
    target: 0,
    event: "start",
  });
  // The fish is the one under the finger as it goes down: by the time it lifts, the fish has swum on.
  const pressed = useRef(-1);
  const look = (mouse: [number, number] | null) => {
    if (engine.current) engine.current.mouse = mouse;
  };
  const tell = useEffectEvent((c: Catch) => {
    setCatch(c);
    if (c.event === "caught") onScore(10);
  });
  useEffect(() => {
    const element = box.current!;
    const made = new FishingEngine(element, canvas.current!, (c) => tell(c));
    // Drawn at once: when a page turns to this game, the sea is already on it.
    made.frame(performance.now(), 0);
    element.dataset.ready = "true";
    engine.current = made;
    const stop = runEngine(element, made, { everyFrame: true });
    return () => {
      stop();
      engine.current = null;
    };
  }, []);
  const f = t.fishing;
  return (
    <div ref={box} className={`${styles.game} ${styles.sea}`}>
      {/* Every press goes to the sea, which knows its fish. The buttons are for the keyboard and screen readers. */}
      <canvas
        ref={canvas}
        className={styles.water}
        aria-hidden="true"
        onPointerDown={({ nativeEvent: e }) => {
          pressed.current = engine.current?.at(e.offsetX, e.offsetY) ?? -1;
        }}
        onPointerMove={({ nativeEvent: e }) => e.pointerType === "mouse" && look([e.offsetX, e.offsetY])}
        onPointerLeave={() => look(null)}
        onClick={() => pressed.current >= 0 && engine.current?.cast(pressed.current)}
      />
      <div className={styles.top}>
        <p className={styles.wanted} aria-live="polite" dir="auto">
          {event === "start" ? f.catch : event === "caught" ? f.caught : f.missed}{" "}
          <b lang="ar">{WORDS[target]}</b>
        </p>
        <Score t={t} score={score} />
      </div>
      {COLORS.map((color, i) => (
        <button
          key={color}
          className={styles.fish}
          type="button"
          data-fish=""
          style={{ "--c": color }}
          onClick={() => engine.current?.cast(i)}
        >
          <svg aria-hidden="true" viewBox="0 0 124 60" width="124" height="60">
            <path className={styles.shadow} d={FISH.body} transform="translate(0 6)" />
            <path className={styles.dark} d={FISH.tail} />
            <path className={styles.dark} d={FISH.fins} />
            <path d={FISH.body} />
            <path className={styles.shine} d={FISH.shine} />
            <circle cx="106" cy="25" r="5.5" fill="#fff" />
            <circle cx="107.5" cy="25" r="2.8" fill="#1E1B1A" />
          </svg>
          <span className="sr-only">{f.fish} </span>
          <span className={styles.fishWord} lang="ar">
            {WORDS[i]}
          </span>
        </button>
      ))}
    </div>
  );
}
