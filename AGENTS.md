# Half-Space agent rules

Source of truth: docs/SPEC.md (section 3). Read it fully before editing.

- Never push, never merge. Owner does both.
- Small logical commits on a named branch. Check git status before git add; never blind git add -A.
- No new dependencies without approval. Font files are fine.
- Run bunx tsc --noEmit, bun run build, bun run test and bun run lint after every task. Report only pass/fail lines.
- No fake data, no empty buttons, no placeholder features presented as finished. Unbuilt things labelled "In development".
- Keep replies under 150 words. State plainly what was not viewed in a browser.
- Work in an agent mode that can write files.

Project: pure tactics analyser. Draggable pitch with formations; AI Coach. No real player names, crests, photos, live data. Players are labels and numbers.
