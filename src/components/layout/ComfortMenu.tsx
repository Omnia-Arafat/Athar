"use client";

import { useEffect, useId, useRef, useState } from "react";

import { Icon } from "@/components/ui/Icon";
import type { Dictionary } from "@/content";
import { setPreferences, type TextSize } from "@/lib/preferences";
import { usePreferences } from "@/lib/use-preferences";

import styles from "./ComfortMenu.module.css";
import { GuideSwitch } from "./GuideSwitch";

const SIZES: TextSize[] = ["normal", "large", "larger"];

/** Text size, contrast and stillness, kept on the device. Escape or a press outside closes it. */
export function ComfortMenu({ t, guide }: { t: Dictionary["comfort"]; guide: Dictionary["hoopoe"] | null }) {
  const [open, setOpen] = useState(false);
  const { text, contrast, motion } = usePreferences();
  const wrap = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const close = (back: boolean) => {
      setOpen(false);
      if (back) opener.current?.focus();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close(true);
    const onOutside = (e: Event) => !wrap.current?.contains(e.target as Node) && close(false);
    addEventListener("keydown", onKey);
    addEventListener("pointerdown", onOutside);
    addEventListener("focusin", onOutside);
    return () => {
      removeEventListener("keydown", onKey);
      removeEventListener("pointerdown", onOutside);
      removeEventListener("focusin", onOutside);
    };
  }, [open]);

  return (
    <div className={styles.wrap} ref={wrap}>
      <button
        ref={opener}
        className={styles.open}
        type="button"
        aria-label={t.open}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen(!open)}
      >
        <Icon name="comfort" size={24} />
      </button>
      {open && (
        <div className={styles.panel} id={id} role="group" aria-label={t.title}>
          <div className={styles.head}>
            <h2 className="display">{t.title}</h2>
            <button
              className={styles.close}
              type="button"
              aria-label={t.close}
              onClick={() => {
                setOpen(false);
                opener.current?.focus();
              }}
            >
              <Icon name="close" />
            </button>
          </div>
          <fieldset className={styles.sizes}>
            <legend>{t.text}</legend>
            <div className={styles.options}>
              {SIZES.map((size, i) => (
                <label key={size} style={{ fontSize: `${1 + i * 0.125}rem` }}>
                  <input
                    type="radio"
                    name="text-size"
                    checked={text === size}
                    onChange={() => setPreferences({ text: size })}
                  />
                  {t.textSizes[size]}
                </label>
              ))}
            </div>
          </fieldset>
          <label className={styles.check}>
            {t.contrast}
            <input
              type="checkbox"
              checked={contrast === "high"}
              onChange={(e) => setPreferences({ contrast: e.target.checked ? "high" : "normal" })}
            />
          </label>
          <label className={styles.check}>
            {t.still}
            <input
              type="checkbox"
              checked={motion === "still"}
              onChange={(e) => setPreferences({ motion: e.target.checked ? "still" : "auto" })}
            />
          </label>
          {guide && (
            <div className={styles.guide}>
              <GuideSwitch t={guide} row />
            </div>
          )}
          <p className={styles.note}>{t.note}</p>
        </div>
      )}
    </div>
  );
}
