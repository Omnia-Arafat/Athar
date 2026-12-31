import { EASE, play } from "@/lib/motion";

/** Small answers of the games. */
export const shake = (el: Element | null) =>
  play(
    el,
    { transform: ["none", "translateX(10px)", "translateX(-10px)", "translateX(5px)", "none"] },
    { duration: 0.4 },
  );

export const popIn = (el: Element | null) =>
  play(
    el,
    { transform: ["scale(.6) rotate(-6deg)", "scale(1.08) rotate(2deg)", "scale(1) rotate(0deg)"] },
    { duration: 0.52, times: [0, 0.6, 1], ease: EASE.out },
  );
