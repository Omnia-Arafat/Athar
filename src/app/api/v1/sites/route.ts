import type { NextRequest } from "next/server";

import { SITE_KINDS, type SiteKind } from "@/data/types";
import { listSites } from "@/server/catalog";
import { fail, localeOf, ok, PUBLIC_READ } from "@/server/http";

/** GET /api/v1/sites?locale=ar|en&kind=book|circle|academy&status=live|soon */
export async function GET(request: NextRequest) {
  const kind = request.nextUrl.searchParams.get("kind");
  const status = request.nextUrl.searchParams.get("status") as "live" | "soon" | null;
  if (kind && !(SITE_KINDS as readonly string[]).includes(kind))
    return fail(400, "bad_kind", `"kind" must be one of: ${SITE_KINDS.join(", ")}.`);
  if (status && status !== "live" && status !== "soon")
    return fail(400, "bad_status", '"status" must be "live" or "soon".');
  const sites = await listSites(localeOf(request), {
    kind: (kind as SiteKind | null) ?? undefined,
    status: status ?? undefined,
  });
  return ok(sites, PUBLIC_READ);
}
