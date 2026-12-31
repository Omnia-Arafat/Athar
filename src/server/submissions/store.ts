import "server-only";

import { mkdir, appendFile } from "node:fs/promises";
import path from "node:path";

import type { Submission } from "@/lib/submission";

export interface SubmissionStore {
  save(submission: Submission): Promise<void>;
}

/** Supabase, through its REST address: one insert needs no client library. The table is in db/001_submissions.sql. */
function supabaseStore(url: string, key: string): SubmissionStore {
  return {
    async save(submission) {
      const response = await fetch(new URL("/rest/v1/submissions", url), {
        method: "POST",
        headers: {
          apikey: key,
          // New secret keys (sb_secret_…) go in `apikey` alone; the older JWT ones are also a bearer token.
          ...(key.startsWith("sb_") ? {} : { Authorization: `Bearer ${key}` }),
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify(submission),
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) throw new Error(`Supabase answered ${response.status} to a new submission`);
    },
  };
}

/** While developing: a file on this machine, one JSON line for each message. Ignored by git. */
const fileStore: SubmissionStore = {
  async save(submission) {
    const folder = path.join(process.cwd(), ".data");
    await mkdir(folder, { recursive: true });
    const line = JSON.stringify({ ...submission, created_at: new Date().toISOString() });
    await appendFile(path.join(folder, "submissions.jsonl"), `${line}\n`, "utf8");
  },
};

/**
 * Where messages are kept, or null when a live site has nowhere to keep them. Null is said out loud: the visitor is
 * offered WhatsApp, with the words they wrote, and is never told that a lost message has arrived.
 */
export function submissionStore(): SubmissionStore | null {
  const { SUPABASE_URL: url, SUPABASE_SECRET_KEY: key, NODE_ENV } = process.env;
  if (url && key) return supabaseStore(url, key);
  return NODE_ENV === "production" ? null : fileStore;
}
