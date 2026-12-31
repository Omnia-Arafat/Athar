import type { NextRequest } from "next/server";

import { listQuotes } from "@/server/catalog";
import { localeOf, ok, PUBLIC_READ } from "@/server/http";

/** GET /api/v1/quotes?locale=ar|en */
export async function GET(request: NextRequest) {
  return ok(await listQuotes(localeOf(request)), PUBLIC_READ);
}
