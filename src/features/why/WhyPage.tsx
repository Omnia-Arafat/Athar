"use client";

import { useRef, type ReactNode } from "react";

import { EmailIcon } from "@/components/layout/ContactIcons";
import { MAIN_ID } from "@/components/layout/SkipLink";
import { ButtonLink } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { whatsappLink } from "@/config/site";
import type { Dictionary } from "@/content";
import { SCRIPTURE } from "@/content/scripture";
import { directionOf, type Locale } from "@/i18n/config";
import { fontReady } from "@/lib/engine/fonts";
import { useEngine } from "@/lib/engine/use-engine";

import { SubmissionForm } from "./SubmissionForm";
import styles from "./WhyPage.module.css";

const QUOTES = [
  { look: "quran", lines: [SCRIPTURE.written] },
  { look: "hadith", lines: [SCRIPTURE.convey] },
  { look: "hadith", lines: [SCRIPTURE.bestOfYou] },
  { look: "poetry", lines: SCRIPTURE.virtues },
] as const;

/**
 * The story of the name. The hoopoe walks it with the reader and writes it on the sand (see trail-engine.ts, which
 * reads this structure: every word is followed by its text, and `data-now` marks what is never kept waiting).
 */
export function WhyPage({ locale, t, header }: { locale: Locale; t: Dictionary; header: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const sand = useRef<HTMLCanvasElement>(null);
  const bird = useRef<HTMLDivElement>(null);
  const sprite = useRef<HTMLCanvasElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const lead = useRef<HTMLParagraphElement>(null);
  const way = useRef<HTMLDivElement>(null);
  const end = useRef<HTMLElement>(null);
  const say = useRef<HTMLDivElement>(null);
  const { why, join, contact, form } = t;

  useEngine(root, async () => {
    const [{ TrailEngine }] = await Promise.all([
      import("./trail-engine"),
      fontReady("display", why.title + why.stations.map((s) => s.word).join("")),
    ]);
    if (!root.current || !way.current) return null;
    const engine = new TrailEngine(
      {
        root: root.current,
        sand: sand.current!,
        bird: bird.current!,
        sprite: sprite.current!,
        title: title.current!,
        lead: lead.current!,
        words: [...way.current.querySelectorAll("h2")],
        end: end.current!,
        say: say.current!,
      },
      directionOf(locale) === "rtl",
    );
    root.current.dataset.ready = "true";
    return engine;
  });

  return (
    <div ref={root} className={styles.page}>
      <canvas ref={sand} className={styles.sand} aria-hidden="true" />
      <div ref={bird} className={styles.bird} aria-hidden="true" data-screen-only>
        <canvas ref={sprite} />
      </div>
      {header}
      <main id={MAIN_ID} tabIndex={-1}>
        <div className={styles.top}>
          <h1 ref={title} className={`display ${styles.title}`}>
            {why.title}
          </h1>
          <p ref={lead} className={styles.lead}>
            {why.lead}
          </p>
        </div>
        <div ref={way} className={styles.way}>
          {why.stations.map(({ word, meaning, source, text }, i) => (
            <section key={word} className={styles.station}>
              <h2 className={`display ${styles.word}`}>{word}</h2>
              <div>
                <p className={`${styles.quote} ${styles[QUOTES[i]!.look]}`} dir="rtl" lang="ar">
                  {QUOTES[i]!.lines.map((line, k) => (
                    <span key={line}>
                      {k > 0 && <br />}
                      {line}
                    </span>
                  ))}
                </p>
                {meaning && <p className={`meaning ${styles.meaning}`}>{meaning}</p>}
                <p className={styles.source}>{source}</p>
                <p className={styles.text}>{text}</p>
              </div>
            </section>
          ))}
        </div>
        <section ref={end} id="join" className={`night ${styles.join}`} aria-labelledby="join-title">
          <div className={styles.wing} aria-hidden="true" />
          <div ref={say} className={styles.say}>
            <p className={`${styles.quote} ${styles.quran}`} dir="rtl" lang="ar">
              {SCRIPTURE.cooperate}
            </p>
            {join.verse.meaning && <p className={`meaning ${styles.meaning}`}>{join.verse.meaning}</p>}
            <p className={styles.source}>{join.verse.source}</p>
            <h2 id="join-title" className={`display ${styles.invite}`}>
              {join.title}
            </h2>
            <p className={styles.text}>{join.text}</p>
            <p className={styles.engineer}>{join.engineer}</p>
            <p className={`display ${styles.name}`}>{join.name}</p>
            <div className={styles.contact} data-now="">
              <ButtonLink tone="amber" href={whatsappLink(join.greeting)} target="_blank" rel="noopener">
                <WhatsAppIcon size={24} />
                {join.whatsapp}
              </ButtonLink>
              <EmailIcon t={contact} />
            </div>
            <div data-now="">
              <SubmissionForm t={form} locale={locale} />
            </div>
            <p className={`${styles.quote} ${styles.hadith}`} dir="rtl" lang="ar">
              {SCRIPTURE.guides}
            </p>
            {join.hadith.meaning && <p className={`meaning ${styles.meaning}`}>{join.hadith.meaning}</p>}
            <p className={styles.source}>{join.hadith.source}</p>
          </div>
        </section>
      </main>
    </div>
  );
}
