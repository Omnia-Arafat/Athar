import type { NextRequest } from "next/server";

import { invalidFields, submissionSchema } from "@/lib/submission";
import { clientAddress, fail, ok } from "@/server/http";
import { createLimiter } from "@/server/rate-limit";
import { submissionStore } from "@/server/submissions/store";

const MAX_BYTES = 16_000;
const limiter = createLimiter({ max: 5, windowMs: 10 * 60_000 });

/** POST /api/v1/submissions: "Show your work". Accepts JSON from this site's own pages only. */
export async function POST(request: NextRequest) {
  const from = request.headers.get("sec-fetch-site");
  if (from && from !== "same-origin" && from !== "none")
    return fail(403, "forbidden", "Messages are accepted from this site only.");
  if (!request.headers.get("content-type")?.includes("application/json"))
    return fail(415, "not_json", "Send JSON.");

  const taken = limiter.take(clientAddress(request.headers));
  if (!taken.ok)
    return fail(429, "slow_down", "Too many messages. Wait a little.", {
      headers: { "Retry-After": String(taken.retryAfter) },
    });

  const raw = await request.text();
  if (raw.length > MAX_BYTES) return fail(413, "too_long", "The message is too long.");
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return fail(400, "bad_json", "The message is not valid JSON.");
  }

  // A field people never see. Whoever fills it is a script: it is thanked, and nothing is kept.
  if (body && typeof body === "object" && "website" in body && body.website)
    return ok({ received: true }, { status: 201 });

  const parsed = submissionSchema.safeParse(body);
  if (!parsed.success)
    return fail(422, "invalid", "Some fields need another look.", {
      fields: Object.fromEntries(invalidFields(parsed.error).map((f) => [f, "invalid"])),
    });

  const store = submissionStore();
  if (!store) return fail(503, "no_storage", "The site has nowhere to keep messages yet.");
  try {
    await store.save(parsed.data);
  } catch (error) {
    // The reason only: what the visitor wrote never goes to the logs.
    console.error("A submission was not saved:", error instanceof Error ? error.message : "unknown");
    return fail(502, "not_saved", "The message could not be saved.");
  }
  return ok({ received: true }, { status: 201 });
}
