"use client";

import { useEffect, useEffectEvent, useRef, type RefObject } from "react";

import { runEngine, type Engine } from "./run";

/**
 * Gives a box its engine. It is loaded when the box is about to come on screen (so its code costs the first visit
 * nothing), it draws only while it is there, and it is let go with the component.
 */
export function useEngine<E extends Engine>(
  box: RefObject<Element | null>,
  load: () => Promise<E | null> | E | null,
  { ahead = "700px" } = {},
) {
  const engine = useRef<E | null>(null);
  const create = useEffectEvent(load);
  useEffect(() => {
    const element = box.current;
    if (!element) return;
    let gone = false;
    let stop: (() => void) | undefined;
    const near = new IntersectionObserver(
      async (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        near.disconnect();
        const made = await create();
        if (!made) return;
        if (gone) return made.destroy?.();
        engine.current = made;
        stop = runEngine(element, made);
      },
      { rootMargin: ahead },
    );
    near.observe(element);
    return () => {
      gone = true;
      near.disconnect();
      stop?.();
      engine.current = null;
    };
  }, [box, ahead]);
  return engine;
}
