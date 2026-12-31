const KEY = "athar:renewed";
/** A second failure this soon is not an old version, and reloading again would only go round in circles. */
const AGAIN_AFTER = 60_000;

/** Files are renamed with every release, so a page left open from before one can ask for a file that is gone. */
export const isStaleVersion = (error: unknown) =>
  error instanceof Error &&
  (error.name === "ChunkLoadError" ||
    /loading (css )?chunk|dynamically imported module/i.test(error.message));

/** Loads the page again to get the current version, once. Says whether it did. */
export function renewPage(now = Date.now()) {
  try {
    if (now - Number(sessionStorage.getItem(KEY) ?? 0) < AGAIN_AFTER) return false;
    sessionStorage.setItem(KEY, String(now));
  } catch {
    return false;
  }
  location.reload();
  return true;
}
