import type { Locale } from "@/i18n/config";

import { ar, type Dictionary } from "./ar";
import { en } from "./en";

const dictionaries: Record<Locale, Dictionary> = { ar, en };

export const getDictionary = (locale: Locale) => dictionaries[locale];
export type { Dictionary };
