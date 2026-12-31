// Creates the tables in db/ on the database that DATABASE_URL points to.
import { readdir, readFile } from "node:fs/promises";

import { neon } from "@neondatabase/serverless";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");
const folder = new URL("../db/", import.meta.url);
for (const file of (await readdir(folder)).filter((f) => f.endsWith(".sql")).sort()) {
  await neon(url).query(await readFile(new URL(file, folder), "utf8"));
  console.log(`${file}: done`);
}
