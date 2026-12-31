import { describe, expect, it } from "vitest";

import { getDictionary } from "@/content";
import { QUOTES } from "@/data/quotes";
import { SITES } from "@/data/sites";
import { SITE_KINDS } from "@/data/types";

/** The shape of a dictionary: its keys all the way down, without the words. */
const shape = (value: unknown, path = ""): string[] =>
  value && typeof value === "object"
    ? Object.entries(value).flatMap(([key, inner]) => shape(inner, `${path}.${key}`))
    : [path];
const texts = (value: unknown): string[] =>
  typeof value === "string"
    ? [value]
    : value && typeof value === "object"
      ? Object.values(value).flatMap(texts)
      : [];

describe("the two languages", () => {
  it("say the same things", () => {
    const arabic = shape(getDictionary("ar")).filter((p) => !p.startsWith(".meta.keywords"));
    const english = shape(getDictionary("en")).filter((p) => !p.startsWith(".meta.keywords"));
    expect(english).toEqual(arabic);
  });
  it("use no emoji", () => {
    for (const text of texts([getDictionary("ar"), getDictionary("en")]))
      expect(text).not.toMatch(/\p{Extended_Pictographic}/u);
  });
});

describe("the shelf", () => {
  it("has a site of every kind, so every door leads somewhere", () => {
    for (const kind of SITE_KINDS) expect(SITES.some((s) => s.kind === kind)).toBe(true);
  });
  it("has unique addresses, and a link for every open site", () => {
    expect(new Set(SITES.map((s) => s.slug)).size).toBe(SITES.length);
    for (const s of SITES.filter((s) => s.status === "live"))
      expect([s.url?.ar, s.url?.en].every((u) => u?.startsWith("https://"))).toBe(true);
  });
  it("names both who a circle is for and what it costs, when that is known", () => {
    expect(SITES.find((s) => s.slug === "sohbah")).toMatchObject({ kind: "circle", free: true });
  });
  it("gives every quote its source and its meaning", () => {
    for (const q of QUOTES) expect([q.source.ar, q.source.en, q.meaning].every(Boolean)).toBe(true);
  });
});
