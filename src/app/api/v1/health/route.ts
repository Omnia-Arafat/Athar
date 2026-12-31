import { ok } from "@/server/http";
import { submissionStore } from "@/server/submissions/store";

export const dynamic = "force-dynamic";

/** GET /api/v1/health: is the site up, and does it have somewhere to keep messages? */
export async function GET() {
  return ok(
    { status: "up", submissions: submissionStore() !== null },
    { headers: { "Cache-Control": "no-store" } },
  );
}
