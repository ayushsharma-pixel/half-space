# Half-Space - agent guide

Interactive football tactics app (TanStack Start, React, Bun). Shared by the owner and the coding agents (Claude, Kilo).

## Commands (Bun only, never npm or npx)

- Install: `bun install`
- Dev: `bun run dev` (http://localhost:3000)
- Checks before any commit: `bun run lint`, `bun run test`, `bun run build`, `bunx tsc --noEmit`

## Rules

- Do not rebuild the app. Make small, reviewable changes.
- No commits or pushes without the owner's approval. Never rewrite pushed history.
- Paste real command output when reporting; never claim a check passed without it.
- Simulated data must carry a visible "Simulated" label. No fake AI results.
- Never commit secrets. Keys live in `.env` (see `.env.example`).
- Edit files with your editor tool, not shell redirects. If a command fails, report the exact error and stop; do not retry many variations.

## Coordination

- One branch per agent, for example `chore/...` for the owner/Claude and `kilo/<task>`. Nobody commits to `main` directly.
- Run `git status` before starting. Do not touch another agent's uncommitted files.
- Whoever merges second regenerates `bun.lock` with `bun install`.

## Architecture notes

- Football sample data for Dream XI lives in `src/data/players.ts` (curated real players, each citing a Wikipedia URL) and `src/data/index.ts` (loader). See `docs/data-sources.md` for sources, licences, and attribution. The legacy fictional data in `src/lib/football-data.ts` remains labelled as fictional.
- Tactical Lab calls a server function (`src/lib/ai-coach.functions.ts`) using an OpenAI-compatible API via `@ai-sdk/openai`. Configure with `OPENAI_API_KEY`, `AI_COACH_MODEL` and optional `OPENAI_BASE_URL`. Without them it returns an honest "not configured" message.
- Pitch drag uses pointer capture on the SVG with `getScreenCTM` mapping; reliable on touch screens.
- The build uses the Nitro node-server preset. Python or GPU inference cannot run inside it, so any computer-vision service must be a separate process or service.

## Football data sources

Dream XI uses a hand-curated, Wikipedia-sourced player dataset in `src/data/players.ts`. No live API is integrated. See `docs/data-sources.md` for sources, licences (Wikipedia text is CC BY-SA 4.0, attribution required), the full source URL list, and notes on unverified fields. No API research or integration will be pursued without owner approval.
