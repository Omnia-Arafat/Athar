import "server-only";

import { DEFAULT_LOCALE, isLocale, type Locale } from "@/i18n/config";

/** Every answer of the API has one of two shapes: `{ data }` or `{ error: { code, message, fields? } }`. */
export const ok = <T>(data: T, init?: ResponseInit) => Response.json({ data }, init);

export function fail(
  status: number,
  code: string,
  message: string,
  extra: { fields?: Record<string, string>; headers?: HeadersInit } = {},
) {
  const { fields, headers } = extra;
  return Response.json(
    { error: { code, message, ...(fields && { fields }) } },
    { status, headers: { "Cache-Control": "no-store", ...headers } },
  );
}

/** Reading is the same for everyone: any site may ask, and caches in between may keep the answer. */
export const PUBLIC_READ = {
  headers: {
    "Access-Control-Allow-Origin": "*",
    "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
  },
};

export function localeOf(request: Request): Locale {
  const asked = new URL(request.url).searchParams.get("locale") ?? "";
  return isLocale(asked) ? asked : DEFAULT_LOCALE;
}

/** The visitor's address as the host's front proxy passes it on. Used only to count requests, never stored. */
export const clientAddress = (headers: Headers) =>
  headers.get("x-real-ip")?.trim() || headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
