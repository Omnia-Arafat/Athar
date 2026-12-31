# أثر · Athar

One door to books of knowledge, Quran circles and academies: Nur al-Bayan, the Sohbah circle, and more to come.
Arabic at `/ar`, English at `/en`; `/` opens in the visitor's language.

## Run it

Needs Node 22.1 or later and pnpm.

```bash
pnpm install
pnpm dev          # http://localhost:3000
```

| Command                        | What it does        |
| ------------------------------ | ------------------- |
| `pnpm build` then `pnpm start` | The production site |
| `pnpm test`                    | Unit tests          |
| `pnpm typecheck`, `pnpm lint`  | Types and lint      |
| `pnpm format`                  | Prettier            |

## Settings

Copy `.env.example` to `.env.local`. Nothing is required to run locally.

| Name                   | Why                                                                                                                                  |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_SITE_URL` | The site's address, for search engines, the sitemap and shared cards. Set it before building for production.                         |
| `DATABASE_URL`         | Where "Show your work" messages are kept (Neon Postgres). Run `pnpm db:setup` once to create the table. Server only: never share it. |

Without a database, messages go to `.data/submissions.jsonl` while developing. In production the API answers
`no_storage`, and the form offers to send the same message on WhatsApp instead.

## Add a site to the shelf

Add one record to [`src/data/sites.ts`](src/data/sites.ts). It gets its object on the shelf, its stage, and its entry in
the API and in search results. To show a demo of itself on the stage, give it a panel in
[`src/features/sites/panels.tsx`](src/features/sites/panels.tsx).

## API

Every answer is `{ "data": … }` or `{ "error": { "code", "message", "fields"? } }`. `locale` is `ar` (default) or `en`.

| Route                                  |                                                                                         |
| -------------------------------------- | --------------------------------------------------------------------------------------- |
| `GET /api/v1/sites?locale&kind&status` | The shelf. `kind`: `book`, `circle`, `academy`. `status`: `live`, `soon`                |
| `GET /api/v1/sites/{slug}?locale`      | One site                                                                                |
| `GET /api/v1/quotes?locale`            | Verses and poetry with their sources                                                    |
| `GET /api/v1/health`                   | Is it up                                                                                |
| `POST /api/v1/submissions`             | "Show your work". From this site's pages only, five messages per address in ten minutes |

Pages and routes read through the same functions in `src/server/catalog.ts`, so moving the shelf to a database changes
one file.

## Where things are

```
src/
  app/            Routes, SEO files, API
  components/     layout/ (header, footer, comfort menu) and ui/ (button, toast, loader, skeleton, icons)
  content/        Every word of the site in both languages; scripture.ts is shared and never retyped
  data/           The shelf and the quotes
  features/       One folder per part of the site: component, style, and its engine
  lib/engine/     One frame loop for the page; engines load near the screen and stop outside it
  server/         What only the server does
```

Quran, hadith and poetry stay in Arabic in both languages, with the meaning and the source beneath them in English.

## Movement and speed

- Interface movement (cards, coins, the opening stage) goes through `src/lib/motion.ts`, a thin layer over Motion's smallest build. It respects stillness.
- Drawings (sand, tree, hoopoe, sea) share one clock, `src/lib/engine/ticker.ts`, and stop when off screen.
- A device that cannot keep up is noticed within a second: scenes then draw every other frame (`html[data-lite]`).
