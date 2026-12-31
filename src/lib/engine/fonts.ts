/** The site's fonts as canvas understands them: next/font gives each family a name of its own at build time. */
export type FontRole = "display" | "body" | "quran" | "prose" | "poetry" | "nur" | "sohbah";

export function fontFamily(role: FontRole) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(`--font-${role}`).trim();
  return value || "serif";
}

/** Waits for a face to be ready for these letters, but never longer than `patience`. */
export function fontReady(role: FontRole, sample: string, weight = 700, patience = 2500) {
  const loading = document.fonts?.load(`${weight} 80px ${fontFamily(role)}`, sample) ?? Promise.resolve();
  return Promise.race([
    Promise.resolve(loading).then(
      () => undefined,
      () => undefined,
    ),
    new Promise<void>((done) => setTimeout(done, patience)),
  ]);
}
