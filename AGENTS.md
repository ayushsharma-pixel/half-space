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

- Football sample data lives only in `src/lib/football-data.ts` and must stay labelled as fictional. The SVG `Pitch` component is shared by all sections.
- Tactical Lab calls a server function (`src/lib/ai-coach.functions.ts`) using an OpenAI-compatible API via `@ai-sdk/openai`. Configure with `OPENAI_API_KEY`, `AI_COACH_MODEL` and optional `OPENAI_BASE_URL`. Without them it returns an honest "not configured" message.
- Pitch drag uses pointer capture on the SVG with `getScreenCTM` mapping; reliable on touch screens.
- The build uses the Nitro node-server preset. Python or GPU inference cannot run inside it, so any computer-vision service must be a separate process or service.

## Potential football data sources (not integrated — research only)

Do not integrate any of these without owner approval. All sample data in `src/lib/football-data.ts` must remain labelled as fictional.

| Source                         | Free tier                                              | Licence / attribution                                                       | Photos & crests          | API key                     | Callable from browser?                              | Notes                                                                      |
| ------------------------------ | ------------------------------------------------------ | --------------------------------------------------------------------------- | ------------------------ | --------------------------- | --------------------------------------------------- | -------------------------------------------------------------------------- |
| OpenFoot API (openfootapi.com) | Starter: 5,000 req/month; Developer: 250,000 req/month | Per-competition source/license metadata in responses                        | Not specified            | Yes (Starter key free)      | Yes (REST over HTTPS, `x-api-key` header)           | Squads, lineups, xG shot maps, match events                                |
| Statyx (api.statyx.io)         | Free: 4 endpoints, 30 req/min                          | Paid plans cover commercial use; free tier not specified for redistribution | Teams have colors        | No key needed for free tier | Yes                                                 | Players, teams, competitions, fixtures — free tier limited to 10 endpoints |
| KickoffAPI (kickoffapi.com)    | Free: 100 req/day, 30 req/min                          | Not specified for redistribution                                            | Team flag URLs available | Yes (free key, no card)     | Yes (`x-api-key` header; push stream needs `?key=`) | 1,245 leagues, squads, lineups, xG, live stream on paid plans              |

Key considerations:

- None of the free tiers explicitly permit player photos or club crests; check each licence before using imagery.
- All require server-side calls to avoid exposing API keys in the browser; proxy through the TanStack Start server function layer.
- Sample data in `src/lib/football-data.ts` is fictional and must remain so until a source is approved and integrated.
