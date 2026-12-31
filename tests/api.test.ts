import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const save = vi.fn();
const storage = { on: true };
vi.mock("@/server/submissions/store", () => ({ submissionStore: () => (storage.on ? { save } : null) }));

const { POST } = await import("@/app/api/v1/submissions/route");
const { GET } = await import("@/app/api/v1/sites/route");

const good = {
  name: "Sara",
  contact: "sara@example.com",
  kind: "app",
  about: "An app that teaches letters",
  locale: "en",
};
let visitor = 0;
const send = (body: unknown, headers: Record<string, string> = {}) =>
  POST(
    new NextRequest("http://localhost/api/v1/submissions", {
      method: "POST",
      headers: { "content-type": "application/json", "x-real-ip": `10.0.0.${++visitor}`, ...headers },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
const code = async (response: Response) => [response.status, (await response.json()).error?.code];

beforeEach(() => {
  save.mockReset();
  storage.on = true;
});

describe("POST /api/v1/submissions", () => {
  it("keeps a good message", async () => {
    expect((await send(good)).status).toBe(201);
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ name: "Sara", free: false, link: "" }));
  });
  it("says which fields to fix", async () => {
    const response = await send({ ...good, contact: "x" });
    expect(response.status).toBe(422);
    expect((await response.json()).error.fields).toEqual({ contact: "invalid" });
  });
  it("refuses other sites, other formats and broken JSON", async () => {
    expect(await code(await send(good, { "sec-fetch-site": "cross-site" }))).toEqual([403, "forbidden"]);
    expect(await code(await send(good, { "content-type": "text/plain" }))).toEqual([415, "not_json"]);
    expect(await code(await send("{"))).toEqual([400, "bad_json"]);
  });
  it("thanks a script and keeps nothing", async () => {
    expect((await send({ ...good, website: "spam" })).status).toBe(201);
    expect(save).not.toHaveBeenCalled();
  });
  it("slows down one address after five messages", async () => {
    const from = { "x-real-ip": "10.9.9.9" };
    for (let i = 0; i < 5; i++) expect((await send(good, from)).status).toBe(201);
    const sixth = await send(good, from);
    expect(sixth.status).toBe(429);
    expect(Number(sixth.headers.get("retry-after"))).toBeGreaterThan(0);
  });
  it("is honest when it cannot keep the message", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    save.mockRejectedValueOnce(new Error("down"));
    expect(await code(await send(good))).toEqual([502, "not_saved"]);
    storage.on = false;
    expect(await code(await send(good))).toEqual([503, "no_storage"]);
  });
});

describe("GET /api/v1/sites", () => {
  const get = async (query: string) => GET(new NextRequest(`http://localhost/api/v1/sites${query}`));
  it("filters by kind and status, in the language asked for", async () => {
    const { data } = await (await get("?kind=book&status=live&locale=en")).json();
    expect(data.map((s: { name: string }) => s.name)).toEqual(["Nur al-Bayan"]);
  });
  it("refuses a kind it does not know", async () => {
    expect((await get("?kind=shop")).status).toBe(400);
  });
});
