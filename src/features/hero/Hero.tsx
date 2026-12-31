"use client";

import { useRef, type ReactNode } from "react";

import { Button, ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import type { Dictionary } from "@/content";
import type { Quote } from "@/data/types";
import { useHoopoe } from "@/features/hoopoe/Hoopoe";
import { SITES_ID } from "@/features/sites/shelf-context";
import { fontReady } from "@/lib/engine/fonts";
import { useEngine } from "@/lib/engine/use-engine";

import styles from "./Hero.module.css";
import { Quotes } from "./Quotes";

export function Hero({
  t,
  quotes,
  rtl,
  header,
}: {
  t: Dictionary["hero"];
  quotes: Quote[];
  rtl: boolean;
  header: ReactNode;
}) {
  const hero = useRef<HTMLElement>(null);
  const sand = useRef<HTMLCanvasElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const { startTour, sandReady } = useHoopoe();
  useEngine(hero, async () => {
    const [{ SandEngine }] = await Promise.all([import("./sand-engine"), fontReady("display", t.title)]);
    if (!sand.current || !hero.current || !title.current) return null;
    const engine = new SandEngine(sand.current, hero.current, title.current, rtl);
    engine.begin();
    sandReady(engine);
    return engine;
  });
  return (
    <section ref={hero} className={styles.hero} data-stop="hero">
      <canvas ref={sand} className={styles.sand} aria-hidden="true" />
      {header}
      <Quotes quotes={quotes} />
      <h1 ref={title} className={`display ${styles.title}`}>
        {t.title}
      </h1>
      <div className={styles.invite}>
        <p className={styles.lead}>{t.lead}</p>
        <div className={styles.actions}>
          <ButtonLink href={`#${SITES_ID}`}>
            {t.explore}
            <Icon name="down" />
          </ButtonLink>
          <Button tone="paper" onClick={startTour}>
            {t.tour}
            <Icon name="onward" flip={!rtl} />
          </Button>
        </div>
      </div>
    </section>
  );
}
