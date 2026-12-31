"use client";

import { useRef, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { toast } from "@/components/ui/toast-store";
import type { Dictionary } from "@/content";
import { SCRIPTURE } from "@/content/scripture";
import type { Locale } from "@/i18n/config";
import { fontReady } from "@/lib/engine/fonts";
import { useEngine } from "@/lib/engine/use-engine";

import styles from "./WordTree.module.css";

/** A good word is like a good tree. What is planted here lives only on this page: nothing is sent or kept. */
export function WordTree({ t, locale }: { t: Dictionary["tree"]; locale: Locale }) {
  const section = useRef<HTMLElement>(null);
  const sky = useRef<HTMLCanvasElement>(null);
  const grove = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [answer, setAnswer] = useState("");
  const [planted, setPlanted] = useState("");
  const [making, setMaking] = useState(false);
  const engine = useEngine(section, async () => {
    const [{ TreeEngine }] = await Promise.all([import("./tree-engine"), fontReady("poetry", "أثر")]);
    if (!sky.current || !grove.current || !box.current || !section.current) return null;
    const words = [...section.current.querySelectorAll("figure, form")];
    return new TreeEngine({ sky: sky.current, grove: grove.current, box: box.current, words });
  });

  const plant = (e: FormEvent) => {
    e.preventDefault();
    const word = field.current!.value.trim();
    if (!word) {
      setAnswer(t.empty);
      return field.current!.focus();
    }
    engine.current?.plant(word);
    setPlanted(word);
    setAnswer(t.planted.replace("{word}", word));
    field.current!.value = "";
  };
  const save = async () => {
    setMaking(true);
    try {
      const { drawWordCard, shareWordCard } = await import("./word-card");
      const card = await drawWordCard(planted, t.cardLine, locale);
      if (!card) throw new Error("The canvas gave no picture");
      if ((await shareWordCard(card, planted)) === "saved")
        toast({ key: "card", tone: "good", text: t.cardSaved });
    } catch {
      toast({ key: "card", tone: "bad", text: t.cardFailed });
    } finally {
      setMaking(false);
    }
  };
  return (
    <section
      ref={section}
      id="tree"
      className={`night ${styles.section}`}
      data-stop="tree"
      aria-labelledby="tree-title"
    >
      <h2 id="tree-title" className="sr-only">
        {t.title}
      </h2>
      <canvas ref={sky} className={styles.sky} role="img" aria-label={t.scene} />
      <canvas ref={grove} className={styles.grove} aria-hidden="true" />
      <div className={styles.row}>
        <figure className={styles.verse} data-title={t.verse.about} data-info={t.verse.info}>
          <blockquote>
            <p className={styles.quran} dir="rtl" lang="ar">
              {SCRIPTURE.goodWord}
            </p>
            {t.verse.meaning && <p className={`meaning ${styles.meaning}`}>{t.verse.meaning}</p>}
          </blockquote>
          <figcaption className={styles.source}>{t.verse.source}</figcaption>
        </figure>
        <div className={styles.words}>
          <figure className={styles.poem} data-title={t.poem.source} data-info={t.poem.info}>
            <blockquote>
              <p className={styles.lines} dir="rtl" lang="ar">
                {SCRIPTURE.writer.flat().map((half) => (
                  <span key={half} className={styles.half}>
                    {half}
                  </span>
                ))}
              </p>
              {t.poem.meaning && <p className={`meaning ${styles.poemMeaning}`}>{t.poem.meaning}</p>}
            </blockquote>
            <figcaption className={styles.source}>{t.poem.source}</figcaption>
          </figure>
          <form className={styles.form} onSubmit={plant}>
            <label htmlFor="good-word">{t.label}</label>
            <div className={styles.field}>
              <input
                ref={field}
                id="good-word"
                type="text"
                maxLength={16}
                autoComplete="off"
                dir="auto"
                placeholder={t.placeholder}
              />
              <Button tone="amber" type="submit">
                {t.plant}
              </Button>
            </div>
            <p className={styles.answer} aria-live="polite">
              {answer}
            </p>
            {planted && (
              <button
                className={styles.save}
                type="button"
                aria-disabled={making}
                onClick={() => !making && save()}
              >
                <Icon name="save" />
                {t.card}
              </button>
            )}
          </form>
        </div>
        <div ref={box} className={styles.tree} />
      </div>
    </section>
  );
}
