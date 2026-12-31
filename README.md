# Half-Space

An interactive football tactics board. A draggable SVG pitch with replay and edit modes, keyframes, captions and tags.

Unofficial fan project. Not affiliated with any club, league or competition.

Code is MIT. Fonts are SIL Open Font Licence 1.1 with their own licence files: Big Shoulders
Display (Copyright 2019 The Big Shoulders Project Authors) and Manrope (Copyright 2018 The
Manrope Project Authors).

See docs/SPEC.md.

## Getting started

Tested with Bun 1.4.5.

## Deploy

Deploy to Cloudflare Workers.

1. Log in: `bunx wrangler login`.
2. Deploy: `bun run deploy` (builds, then `wrangler deploy`).
3. Set server secrets, never commit them: `bunx wrangler secret put OPENAI_API_KEY`.
4. Generate Worker types after changing bindings: `bun run cf-typegen`.

Preview locally with `bun run preview`.
