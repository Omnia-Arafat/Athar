import "server-only";

import { mkdir, appendFile } from "node:fs/promises";
import path from "node:path";

import { neon } from "@neondatabase/serverless";

import type { Submission } from "@/lib/submission";

export interface SubmissionStore {
  save(submission: Submission): Promise<void>;
}

/** Neon Postgres, over HTTPS: one insert needs no open connection. The table is in db/001_submissions.sql. */
function neonStore(url: string): SubmissionStore {
  return {
    async save({ name, contact, kind, link, about, free, locale }) {
      await neon(url).query(
        `insert into submissions (name, contact, kind, link, about, free, locale)
         values ($1, $2, $3, $4, $5, $6, $7)`,
        [name, contact, kind, link, about, free, locale],
        { fetchOptions: { cache: "no-store", signal: AbortSignal.timeout(8000) } },
      );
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
  const { DATABASE_URL: url, NODE_ENV } = process.env;
  if (url) return neonStore(url);
  return NODE_ENV === "production" ? null : fileStore;
}
