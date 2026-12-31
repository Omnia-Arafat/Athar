import { onStillChange } from "@/lib/preferences";

import { addFrame, isLite, type Frame } from "./ticker";

/** Anything drawn over time: a scene is told its size, asked for frames while it is on screen, then let go. */
export interface Engine {
  frame: Frame;
  /** The box changed size, or motion was switched on or off: measure again and draw. */
  resize?(): void;
  destroy?(): void;
}

/**
 * Runs an engine only while `box` is near the screen, and returns the function that ends it. `everyFrame` is for what is
 * played with: it keeps its full rate on a slow device too.
 */
export function runEngine(box: Element, engine: Engine, { margin = "120px", everyFrame = false } = {}) {
  let stop: (() => void) | null = null;
  let held = 0;
  const frame: Frame = (now, dt) => {
    // Being covered by what replaces it: its last picture is enough, and the opening keeps the time.
    if (box.closest("[inert]")) return;
    if (isLite() && !everyFrame && !held) return void (held = dt || 0.001);
    engine.frame(now, held + dt);
    held = 0;
  };
  const seen = new IntersectionObserver(
    (entries) => {
      const visible = entries.at(-1)?.isIntersecting ?? false;
      if (visible && !stop) stop = addFrame(frame);
      else if (!visible && stop) {
        stop();
        stop = null;
      }
    },
    { rootMargin: margin },
  );
  seen.observe(box);
  const sized = new ResizeObserver(() => engine.resize?.());
  sized.observe(box);
  const unsubscribe = onStillChange(() => engine.resize?.());
  return () => {
    stop?.();
    seen.disconnect();
    sized.disconnect();
    unsubscribe();
    engine.destroy?.();
  };
}
