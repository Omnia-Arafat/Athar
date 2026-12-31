/** Where the pointer is, read by the scenes that lean towards it. One listener for the whole page. */
export const pointer = { x: 0, y: 0, movedAt: 0 };

let listening = false;

export function trackPointer() {
  if (listening || typeof window === "undefined") return;
  listening = true;
  pointer.x = innerWidth / 2;
  pointer.y = innerHeight / 2;
  addEventListener(
    "pointermove",
    (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.movedAt = performance.now();
      const button = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-press]") : null;
      if (!button) return;
      // The light on a pressed button follows the pointer.
      const box = button.getBoundingClientRect();
      button.style.setProperty("--mx", `${e.clientX - box.left}px`);
      button.style.setProperty("--my", `${e.clientY - box.top}px`);
    },
    { passive: true },
  );
}
