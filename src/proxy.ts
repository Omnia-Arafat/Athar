import { NextResponse, type NextRequest } from "next/server";

import { isLocale, LOCALE_COOKIE, preferredLocale } from "@/i18n/config";

/** "/" and "/why" open in the visitor's language: the one they picked before, or the one their browser asks for. */
export function proxy(request: NextRequest) {
  const picked = request.cookies.get(LOCALE_COOKIE)?.value ?? "";
  const locale = isLocale(picked) ? picked : preferredLocale(request.headers.get("accept-language"));
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${url.pathname === "/" ? "" : url.pathname}`;
  const response = NextResponse.redirect(url, 307);
  response.headers.set("Vary", "Accept-Language, Cookie");
  return response;
}

export const config = { matcher: ["/", "/why"] };
