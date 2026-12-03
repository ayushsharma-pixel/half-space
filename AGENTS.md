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

Club rosters for the 2026–27 season are taken from the actual Wikipedia season pages:

- Premier League: https://en.wikipedia.org/wiki/2026–27_Premier_League
- La Liga: https://en.wikipedia.org/wiki/2026–27_La_Liga
- Serie A: https://en.wikipedia.org/wiki/2026–27_Serie_A
- Bundesliga: https://en.wikipedia.org/wiki/2026–27_Bundesliga
- Ligue 1: https://en.wikipedia.org/wiki/2026–27_Ligue_1
- UEFA Champions League (league phase): https://en.wikipedia.org/wiki/2026–27_UEFA_Champions_League

Club metadata (country, stadium, founded year, Wikipedia URL, Wikidata ID) is resolved from Wikidata sitelinks only. No Wikipedia URLs are constructed or guessed — a club without a Wikidata sitelink has `wikipediaUrl`, `stadium`, `founded` and `wikidataId` omitted.

### Licences

- Wikidata data: CC0 1.0 Universal (public domain dedication).
- Wikipedia season-page text and club lists: CC BY-SA 4.0 (Attribution-ShareAlike). Attribution required.

### Attribution

Club data in this project uses Wikidata (CC0) and Wikipedia (CC BY-SA 4.0) content. Half-Space is not endorsed by or affiliated with Wikidata, Wikimedia Foundation, UEFA, or any football club, league, or competition.

### Unverified fields

Some clubs could not be matched to a verified Wikidata entry. Those clubs appear with `league` set but `wikipediaUrl`, `stadium`, `founded`, and `wikidataId` omitted. They are not errors — they are deliberately incomplete pending Wikidata verification.

### No live API

No live football API is integrated. Club data is generated statically from `scripts/build-clubs.ts` and committed to `src/data/clubs.json`. No player photos or club crests are hosted or linked, as no free-tier source explicitly permits them.

### Live squad APIs evaluated (not used)

- **API Ninjas Football API**: Free tier Terms §3.1 prohibits sharing/distributing Output to third parties — cannot display squad data publicly.
- **football-data.org**: Squad data requires "Free + Deep Data" (€29/mo) or higher; Terms §9.1 restricts referencing player/squad data after subscription cancellation.

---
_Full details: [docs/data-sources.md](docs/data-sources.md)_