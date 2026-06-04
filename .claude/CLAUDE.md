# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

Starter repository for an internal "Vibe Coding" diagnostic hackathon (June 2026). The subject is a **meeting-notes app** (`app/`) that participants improve over 1.5 hours by working through 6 user stories in `tasks/user-stories.md`. The exercise measures *how* AI coding tools are used, not completion rate.

Practical implication for working here: changes are scoped to the meeting-notes feature. The user stories in `tasks/user-stories.md` are the source of truth for what to build, and they deliberately conflict on priority (business impact vs. implementation cost) — read them before making product decisions. Spec examples land in `tasks/specs/` only mid-event (`git pull upstream main`); that directory does not exist yet.

## Architecture

Three Docker Compose services in `app/` (`web` → `api` → `db`), all `linux/arm64` (Apple Silicon assumed):

- **`web/`** — Next.js 15 App Router, React 19, Tailwind. Pages are **all client components** (`'use client'`) that fetch in `useEffect` and hold `meetings`/`error` in local state — there is no server-side data fetching, no shared data layer, and no global state. Each page re-fetches independently.
- **`api/`** — Express 4 + TypeScript, run with `tsx watch` (no build step in dev). A single CRUD router (`src/routes/meetings.ts`) talks to Postgres through one shared Prisma client (`src/lib/db.ts`).
- **`db/`** — Postgres 16, exposed on host port **5433** (container 5432).

Data flow: page component → `web/lib/api.ts` (typed `fetch` wrappers, all `cache: 'no-store'`) → Express route → Prisma → Postgres. The `Meeting` shape is defined twice and must be kept in sync manually: `api/prisma/schema.prisma` (DB) and `web/lib/types.ts` (frontend). There is no codegen or shared types package bridging them.

The only model is `Meeting { id, title, body, meetingDate, createdAt, updatedAt }`. `cuid` ids. No tags, no search, no soft-delete — several user stories ask for exactly these, so adding them means schema + API + frontend changes together.

Things that look intentional but are wired loosely (relevant because user stories target them):
- `formatDate` in `web/lib/api.ts` does `new Date(iso).toISOString().slice(0,10)` — this is the off-by-a-day date bug (story #1) and lives in the display path, not the DB.
- The Delete button in `web/app/meetings/[id]/page.tsx` calls the API with no confirmation (story #2).
- `POST /api/meetings` has a `// TODO: validate input` — input is unvalidated.

## Running

Everything runs through Docker Compose from `app/`; there is no host-level dev setup.

```bash
cd app
docker compose up            # build + start; first run seeds 12 meetings
docker compose down          # stop (DB volume persists)
docker compose down -v       # stop + wipe DB/node_modules volumes (clean slate)
```

- Web: http://localhost:3000 · API: http://localhost:4000 · health: http://localhost:4000/health
- On startup the `api` service runs `prisma db push` → `seed.ts` → `npm run dev`. The seed is idempotent (skips if any meetings exist).

`node_modules` and `.next` live in named volumes, so editing `package.json` or schema usually requires running commands **inside the container** rather than on the host.

## Common operations

```bash
# Schema change: edit api/prisma/schema.prisma, then inside the container:
docker compose exec api npx prisma db push --accept-data-loss
docker compose exec api npx prisma generate    # regenerate client after schema edits
# This is a hackathon env — db push, NOT committed migrations.

# Frontend lint — BROKEN as-is: `npm run lint` (next lint) is deprecated in this
# Next version and drops into an interactive ESLint-setup prompt (no eslint config
# present). There is no working lint command; rely on TypeScript + manual verify.

# Verify changes
curl http://localhost:4000/api/meetings | jq
docker compose exec db psql -U app meetings -c 'SELECT title, "meetingDate" FROM "Meeting";'
```

There is **no test suite** in this repo — verification is manual (curl the API, query the DB, open the browser).

## Documentation reading priority

When reading documentation, prioritize English (`.md`) files over Japanese (`.ja.md`) or Vietnamese (`.vi.md`) versions. This reduces token usage while maintaining full understanding. Only read language-specific versions when explicitly needed.

## Submission flow (event mechanics)

`origin` is the participant's fork; `upstream` is the canonical repo. Work goes on a branch, then a PR from the fork into `main`. Do not file GitHub issues against the repo during the event. Docs in `docs/` and `tasks/` are mirrored in English / Japanese (`.ja.md`) / Vietnamese (`.vi.md`) — edit the relevant language set together if you touch them.
