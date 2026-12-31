import { beforeEach, describe, expect, it, vi } from "vitest";

import { isStaleVersion, renewPage } from "@/lib/stale-version";

const reload = vi.fn();
const kept = new Map<string, string>();

beforeEach(() => {
  reload.mockClear();
  kept.clear();
  vi.stubGlobal("location", { reload });
  vi.stubGlobal("sessionStorage", {
    getItem: (key: string) => kept.get(key) ?? null,
    setItem: (key: string, value: string) => void kept.set(key, value),
  });
});

describe("a page left open from an older version", () => {
  it("is told apart from other errors", () => {
    const gone = Object.assign(new Error("Loading chunk 518 failed."), { name: "ChunkLoadError" });
    expect(isStaleVersion(gone)).toBe(true);
    expect(isStaleVersion(new Error("x is not a function"))).toBe(false);
  });

  it("renews itself once, not in circles", () => {
    expect(renewPage(1_000_000)).toBe(true);
    expect(renewPage(1_005_000)).toBe(false);
    expect(reload).toHaveBeenCalledTimes(1);
    expect(renewPage(1_100_000)).toBe(true);
  });

  it("never reloads where it cannot remember that it did", () => {
    vi.stubGlobal("sessionStorage", undefined);
    expect(renewPage()).toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });
});
