/**
 * One requestAnimationFrame loop for the whole page. Every moving thing subscribes to it, so nothing runs
 * a loop of its own, and the loop stops when nobody is listening.
 */
export type Frame = (now: number, dt: number) => void;

const subscribers = new Map<Frame, { always: boolean }>();
let raf = 0;
let last = 0;
let solo: Frame | null = null;

/**
 * A device that cannot keep up (no graphics card, an old phone) is noticed within a second. From then on the scenes draw
 * every other frame, so scrolling and pressing stay quick, and the style sheets drop what is dear (`data-lite`).
 */
let lite = false;
let slow = 0;
export const isLite = () => lite;

function watch(ms: number) {
  if (lite || ms > 250) return;
  slow = Math.max(0, slow + (ms > 24 ? 1 : -1));
  if (slow < 30) return;
  lite = true;
  document.documentElement.dataset.lite = "";
}

function run(now: number) {
  raf = requestAnimationFrame(run);
  const dt = Math.min(0.12, (now - (last || now)) / 1000);
  if (last) watch(now - last);
  last = now;
  for (const [frame, { always }] of [...subscribers]) {
    if (solo && frame !== solo && !always) continue;
    if (subscribers.has(frame)) frame(now, dt);
  }
}

/** `always` keeps a frame running while another one has the stage to itself. */
export function addFrame(frame: Frame, { always = false } = {}) {
  subscribers.set(frame, { always });
  if (!raf) {
    last = 0;
    raf = requestAnimationFrame(run);
  }
  return () => {
    subscribers.delete(frame);
    if (solo === frame) solo = null;
    if (!subscribers.size) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
}

/** Gives one heavy moment (a page turning) all of the frame budget. */
export function setSolo(frame: Frame | null) {
  solo = frame;
}
