/**
 * What a visitor chose for their own comfort: text size, contrast, stillness, and whether the hoopoe explains.
 * Kept on the device, written on <html> as data attributes, and applied by a boot script before the first paint.
 */
export type TextSize = "normal" | "large" | "larger";

export interface Preferences {
  text: TextSize;
  contrast: "normal" | "high";
  motion: "auto" | "still";
  guide: boolean;
}

export const PREFERENCES_KEY = "athar-comfort";
export const DEFAULT_PREFERENCES: Preferences = {
  text: "normal",
  contrast: "normal",
  motion: "auto",
  guide: true,
};

let current: Preferences = DEFAULT_PREFERENCES;
let loaded = false;
const listeners = new Set<() => void>();
const stillListeners = new Set<() => void>();

/** Asked once and kept up to date: drawings read it on every frame. */
let systemStill = false;

export function parsePreferences(raw: string | null): Preferences {
  try {
    const v = JSON.parse(raw ?? "{}") as Partial<Preferences>;
    return {
      text: v.text === "large" || v.text === "larger" ? v.text : "normal",
      contrast: v.contrast === "high" ? "high" : "normal",
      motion: v.motion === "still" ? "still" : "auto",
      guide: v.guide !== false,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    current = parsePreferences(localStorage.getItem(PREFERENCES_KEY));
  } catch {
    // Storage is blocked: the choices last for this visit only.
  }
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  systemStill = reduced.matches;
  reduced.addEventListener("change", () => {
    systemStill = reduced.matches;
    stillListeners.forEach((f) => f());
  });
}

export function getPreferences() {
  load();
  return current;
}

export function setPreferences(change: Partial<Preferences>) {
  const before = isStill();
  current = { ...getPreferences(), ...change };
  try {
    localStorage.setItem(PREFERENCES_KEY, JSON.stringify(current));
  } catch {
    // See load().
  }
  const { dataset } = document.documentElement;
  dataset.text = current.text;
  dataset.contrast = current.contrast;
  dataset.motion = current.motion;
  listeners.forEach((f) => f());
  if (before !== isStill()) stillListeners.forEach((f) => f());
}

export function subscribePreferences(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** True when nothing should move: the device asks for it, or the visitor did here. */
export const isStill = () => getPreferences().motion === "still" || systemStill;

export function onStillChange(listener: () => void) {
  load();
  stillListeners.add(listener);
  return () => void stillListeners.delete(listener);
}

/** Runs in <head>: no flash of the wrong size or contrast, and CSS knows that scripts are on. */
export const PREFERENCES_BOOT = `(function(d){d.dataset.js="on";try{var p=JSON.parse(localStorage.getItem("${PREFERENCES_KEY}")||"{}");if(p.text)d.dataset.text=p.text;if(p.contrast)d.dataset.contrast=p.contrast;if(p.motion)d.dataset.motion=p.motion}catch(e){}})(document.documentElement)`;
