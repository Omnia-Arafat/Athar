import type { NextRequest } from "next/server";

import { getSite } from "@/server/catalog";
import { fail, localeOf, ok, PUBLIC_READ } from "@/server/http";

/** GET /api/v1/sites/{slug}?locale=ar|en */
export async function GET(request: NextRequest, { params }: RouteContext<"/api/v1/sites/[slug]">) {
  const site = await getSite((await params).slug, localeOf(request));
  return site ? ok(site, PUBLIC_READ) : fail(404, "not_found", "There is no site with this name.");
}
