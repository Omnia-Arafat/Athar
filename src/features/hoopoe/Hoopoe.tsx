"use client";

import {
  createContext,
  use,
  useCallback,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import type { Dictionary } from "@/content";
import { SITE_KINDS } from "@/data/types";
import type { SandEngine } from "@/features/hero/sand-engine";
import { useShelf } from "@/features/sites/shelf-context";
import { addFrame } from "@/lib/engine/ticker";
import { getPreferences, isStill, onStillChange } from "@/lib/preferences";
import { usePreferences } from "@/lib/use-preferences";

import { HoopoeEngine } from "./hoopoe-engine";
import styles from "./Hoopoe.module.css";

/** The tour goes by these: every section has a `data-stop`. The two sites share the stage. */
const TOUR = ["hero", "nur", "sohbah", "shelf", "journey", "tree", "doors"] as const;
const stopOf = (step: number) => {
  const key = TOUR[step]!;
  return document.querySelector(`[data-stop="${key === "nur" || key === "sohbah" ? "stage" : key}"]`);
};

interface Speech {
  kind: "greeting" | "tip" | "tour" | "find";
  title: string;
  text: string;
  step?: number;
}
interface Guide {
  startTour(): void;
  explain(element: Element, title: string, text: string): void;
  /** The hero's sand is ready to be written on. */
  sandReady(sand: SandEngine): void;
}
const GuideContext = createContext<Guide | null>(null);

export function useHoopoe() {
  const guide = use(GuideContext);
  if (!guide) throw new Error("useHoopoe needs a <HoopoeProvider>");
  return guide;
}

/**
 * The site's guide. It explains what the pointer or the keyboard rests on (anything with `data-title` and `data-info`),
 * leads the tour, and finds a site by its kind.
 */
export function HoopoeProvider({
  t,
  rtl,
  kinds,
  children,
}: {
  t: Dictionary["hoopoe"];
  rtl: boolean;
  kinds: Dictionary["sites"]["kinds"];
  children: ReactNode;
}) {
  const shelf = useShelf();
  const { guide } = usePreferences();
  const [speech, setSpeech] = useState<Speech | null>(null);
  const bird = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const engine = useRef<HoopoeEngine | null>(null);
  const sand = useRef<SandEngine | null>(null);
  const saying = useRef<Speech | null>(null);
  const about = useRef<Element | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const saidAt = useRef(0);

  const hide = useCallback((back = false) => {
    if (!saying.current) return;
    saying.current = null;
    about.current = null;
    engine.current?.dismiss();
    if (back) opener.current?.focus({ preventScroll: true });
    opener.current = null;
  }, []);

  /** `take` moves the keyboard into the bubble: when it was asked for, never when it comes by itself. */
  const say = useCallback((speech: Speech, element: Element | null, take = false) => {
    if (take && !bubble.current?.contains(document.activeElement))
      opener.current = document.activeElement as HTMLElement;
    saying.current = speech;
    about.current = element;
    saidAt.current = scrollY;
    setSpeech(speech);
    // Two frames: the bubble must have its words before it is measured.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const bird = engine.current;
        if (!bird || saying.current !== speech) return;
        bird.open = true;
        bird.place(element);
        if (take) next.current?.focus({ preventScroll: true });
      }),
    );
  }, []);

  const step = (i: number) => {
    const key = TOUR[i];
    if (!key) return hide(true);
    if (key === "shelf") shelf.filterBy(null);
    if (key === "nur") shelf.show("nur-al-bayan", "fade");
    if (key === "sohbah") shelf.show("sohbah", "fade");
    const top = i ? stopOf(i)!.getBoundingClientRect().top + scrollY - 10 : 0;
    scrollTo({ top, behavior: isStill() ? "auto" : "smooth" });
    const [title, text] = t.tour[key] as [string, string];
    say({ kind: "tour", title, text, step: i }, null, true);
  };
  const startTour = useEffectEvent(() => step(0));
  const find = () => {
    if (saying.current) return hide(true);
    say({ kind: "find", title: t.findTitle, text: t.find }, null, true);
  };

  const greet = useEffectEvent(() => {
    if (saying.current || scrollY > 300 || innerWidth < 640 || !getPreferences().guide) return;
    const greeting: Speech = { kind: "greeting", title: t.helloTitle, text: t.hello };
    say(greeting, null);
    setTimeout(
      () => saying.current === greeting && !bubble.current?.matches(":hover, :focus-within") && hide(),
      9000,
    );
  });

  const createBird = useEffectEvent(
    () =>
      new HoopoeEngine(
        {
          bird: bird.current!,
          canvas: canvas.current!,
          bubble: bubble.current!,
          hero: stopOf(0) as HTMLElement,
        },
        { sand: () => sand.current, rtl, onReady: () => greet() },
      ),
  );
  useEffect(() => {
    const made = createBird();
    engine.current = made;
    if (sand.current?.ready) made.begin();
    // It is always on screen, so it keeps moving even while a page turns.
    const stop = addFrame((now, dt) => made.frame(now, dt), { always: true });
    const resize = () => made.resize();
    addEventListener("resize", resize);
    const unsubscribe = onStillChange(resize);
    return () => {
      stop();
      unsubscribe();
      removeEventListener("resize", resize);
      engine.current = null;
    };
  }, []);

  useEffect(() => {
    let waiting = 0;
    const rest = (target: EventTarget | null) => {
      clearTimeout(waiting);
      if (!(target instanceof Element) || sand.current?.writing) return;
      if (saying.current?.kind === "tour" || saying.current?.kind === "find") return;
      if (bubble.current?.contains(target) || bird.current?.contains(target)) return;
      const thing = target.closest<HTMLElement>("[data-info]");
      if (thing && getPreferences().guide) {
        if (thing === about.current) return;
        const { title = "", info = "" } = thing.dataset;
        waiting = window.setTimeout(() => say({ kind: "tip", title, text: info }, thing), 480);
      } else if (saying.current?.kind === "tip") waiting = window.setTimeout(() => hide(), 1100);
    };
    const over = (e: PointerEvent) => e.pointerType === "mouse" && rest(e.target);
    const focus = (e: FocusEvent) =>
      e.target instanceof Element && e.target.matches(":focus-visible") && rest(e.target);
    const scroll = () => {
      const kind = saying.current?.kind;
      if (kind && kind !== "tour" && Math.abs(scrollY - saidAt.current) > 90) hide();
    };
    const key = (e: KeyboardEvent) => e.key === "Escape" && hide(true);
    addEventListener("pointerover", over);
    addEventListener("focusin", focus);
    addEventListener("scroll", scroll, { passive: true });
    addEventListener("keydown", key);
    return () => {
      clearTimeout(waiting);
      removeEventListener("pointerover", over);
      removeEventListener("focusin", focus);
      removeEventListener("scroll", scroll);
      removeEventListener("keydown", key);
    };
  }, [hide, say]);

  // Told to be quiet: whatever it was saying by itself stops.
  useEffect(() => {
    if (!guide) hide();
  }, [guide, hide]);

  const tour = useRef(() => {});
  useEffect(() => {
    tour.current = () => startTour();
  }, []);
  const value = useMemo<Guide>(
    () => ({
      startTour: () => tour.current(),
      explain: (element, title, text) => say({ kind: "tip", title, text }, element, true),
      sandReady(ready) {
        sand.current = ready;
        engine.current?.begin();
      },
    }),
    [say],
  );

  const last = speech?.kind === "tour" && speech.step === TOUR.length - 1;
  return (
    <GuideContext value={value}>
      {children}
      <div ref={bubble} className={styles.bubble} role="status" data-screen-only>
        {speech && (
          <>
            <strong className={styles.title}>{speech.title}</strong>
            <span className={styles.text}>{speech.text}</span>
            {speech.kind === "find" && (
              <div className={styles.row}>
                {SITE_KINDS.map((kind) => (
                  <button
                    key={kind}
                    className={styles.kind}
                    type="button"
                    onClick={() => {
                      hide();
                      shelf.seek(kind);
                    }}
                  >
                    {kinds[kind]}
                  </button>
                ))}
              </div>
            )}
            <div className={styles.row}>
              <button
                ref={next}
                className={styles.next}
                type="button"
                onClick={() => step(speech.kind === "tour" ? speech.step! + 1 : 0)}
              >
                {last ? t.end : speech.kind === "tour" ? t.next : t.takeTour}
              </button>
              <button className={styles.close} type="button" onClick={() => hide(true)}>
                {t.close}
              </button>
            </div>
          </>
        )}
      </div>
      <div ref={bird} className={styles.bird} data-screen-only>
        <canvas ref={canvas} aria-hidden="true" />
        <button className={styles.button} type="button" aria-label={t.button} onClick={find} />
      </div>
    </GuideContext>
  );
}
