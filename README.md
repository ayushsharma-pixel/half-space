# Half-Space - Beyond the Beautiful Game

An interactive football tactics app: a draggable pitch with formation presets (4-3-3, 4-2-3-1, 3-5-2), a Dream XI builder and a Football Universe explorer. Club data in Football Universe is sourced from Wikidata (CC0) and Wikipedia season pages (CC BY-SA 4.0); all player and standings data is fictional sample data.

Half-Space is not endorsed by or affiliated with Wikidata, the Wikimedia Foundation, UEFA, or any football club, league, or competition.

Built with TanStack Start, React, Tailwind and Bun.

## About

"Half-space" refers to the vertical channels between the wide area and the centre of the pitch — the zone where creativity and tactical advantage are won. This platform is built for exploring that space: tactics, squads and the stories behind them.

## Getting started

```bash
bun install
bun run dev
```

The app runs at http://localhost:3000.

## AI Coach (optional)

Copy `.env.example` to `.env` and set `OPENAI_API_KEY` and `AI_COACH_MODEL`. Without them the coach shows a "not configured" message.

## Commands

- `bun run test` - run tests
- `bun run lint` - lint
- `bun run build` - production build

See `AGENTS.md` for contributor and agent rules.

## Fonts

- Big Shoulders Display — SIL Open Font License 1.1. Copyright 2019 The Big Shoulders Project Authors (https://github.com/xotypeco/big_shoulders). See `src/fonts/big-shoulders-display/OFL.txt`
- Manrope — SIL Open Font License 1.1. Copyright 2018 The Manrope Project Authors (https://github.com/googlefonts/manrope). See `src/fonts/manrope/OFL.txt`

## Data sources

Club data in Football Universe comes from Wikidata (CC0) and Wikipedia 2026–27 season pages (CC BY-SA 4.0). See `docs/data-sources.md` for sources, licences, and attribution.
