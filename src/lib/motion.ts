import { animate } from "motion/mini";

import { isStill } from "@/lib/preferences";

type Keyframes = Record<string, string[] | number[]>;
type Options = NonNullable<Parameters<typeof animate>[2]>;

export const EASE = {
  out: [0.2, 0.8, 0.2, 1],
  spring: [0.2, 1.3, 0.4, 1],
  bloom: [0.45, 0.05, 0.3, 1],
} as const satisfies Record<string, readonly [number, number, number, number]>;

/**
 * Every movement of the interface goes through here: Motion's smallest build, which hands the work to the browser.
 * Nothing moves for a visitor who asked for stillness (`done` still runs), and no style is left behind on the element.
 */
export function play(el: Element | null, keyframes: Keyframes, options: Options, done?: () => void) {
  if (!el || isStill()) {
    done?.();
    return () => {};
  }
  let live = true;
  const tidy = () => Object.keys(keyframes).forEach((k) => ((el as HTMLElement).style[k as "opacity"] = ""));
  const running = animate(el, keyframes, options);
  void running.finished.then(() => {
    if (!live) return;
    live = false;
    tidy();
    done?.();
  });
  return () => {
    if (!live) return;
    live = false;
    running.cancel();
    tidy();
  };
}
