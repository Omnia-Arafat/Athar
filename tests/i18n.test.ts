import { describe, expect, it } from "vitest";

import { formatNumber, isLocale, pathFor, preferredLocale } from "@/i18n/config";
import { DEFAULT_PREFERENCES, parsePreferences } from "@/lib/preferences";

describe("preferredLocale", () => {
  it.each([
    ["en-US,en;q=0.9,ar;q=0.8", "en"],
    ["fr-FR,fr;q=0.9,ar;q=0.4,en;q=0.7", "en"],
    ["ar-EG", "ar"],
    ["fr", "ar"],
    [null, "ar"],
  ])("%s opens %s", (header, locale) => expect(preferredLocale(header)).toBe(locale));
});

it("writes numbers as the readers of the page do", () => {
  expect(formatNumber(105, "ar")).toBe("١٠٥");
  expect(formatNumber(105, "en")).toBe("105");
});

it("knows its own languages only", () => {
  expect([isLocale("ar"), isLocale("fr"), pathFor("en", "/why")]).toEqual([true, false, "/en/why"]);
});

it("reads preferences, and survives anything else in storage", () => {
  expect(parsePreferences('{"text":"larger","guide":false}')).toMatchObject({ text: "larger", guide: false });
  for (const raw of [null, "", "not json", '{"text":"<b>"}'])
    expect(parsePreferences(raw)).toEqual(DEFAULT_PREFERENCES);
});
