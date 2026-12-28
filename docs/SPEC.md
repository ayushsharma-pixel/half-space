# Half-Space: Rebuild Specification

Written 13 December 2026 so the project can be rebuilt after a laptop reset. Save it in the repo as `docs/SPEC.md`, commit it, and push it first, so it can never be lost again.

## 1. Where things stand

- GitHub `main` (public, MIT) holds 43 commits: Stages 1 to 3 (design tokens, nav, homepage, Tactical Lab with SVG pitch and drag), the clubs data work, Dream XI, Football Universe, font credits, `.gitattributes`, `bun.lock`.
- Everything built after that lived on local branches that were never pushed and is lost: scenario format, playback engine, Board, speed limits, 2v2 mode, set pieces, the redesign plan. This document replaces it.
- Decision taken: Half-Space is a pure tactics analyser. Dream XI, Football Universe, player data, club data and the Wikipedia and Wikidata attribution are removed.

## 2. Product

- An interactive football tactics editor and analyser with moving figures. Editor first. 2D now, 3D playback later.
- Small-sided by default (2v2 up to 6v6). Set pieces (corners, free kicks) allow up to 11 per side.
- No real player names, no crests, no photos, no live data. Players are labels and numbers.
- Footer and README state: unofficial fan project, not affiliated with any club, league or competition.
- Name: Half-Space. Tagline: Beyond the Beautiful Game. Half-spaces are the vertical channels between the wide area and the centre of the pitch.

## 3. Rules for any coding agent

- Never push, never merge. The owner does both.
- Small logical commits on a named branch. Check `git status` before `git add`; never blind `git add -A`.
- No new dependencies without approval. Font files are fine.
- Run `bunx tsc --noEmit`, `bun run build`, `bun run test` and `bun run lint` after every task. Report only pass or fail lines.
- No fake data, no empty buttons, no placeholder features presented as finished. Unbuilt things are labelled "In development".
- Keep replies under 150 words. State plainly what was not viewed in a browser; the agent cannot see the page.
- Work in an agent mode that can write files. Read-only modes (such as Ask) cannot.

## 4. Scenario format v2

Coordinates are metres. Origin is the top-left of the pitch, x grows to the right, y grows downward. Angles: 0 rad points along +x and increases clockwise on screen.

- `version: 2`, `title`.
- `pitch`: `{ length, width }`. Presets: mini 40x30 (default), small-sided 60x40, half 52.5x68, full 105x68. Bounds: length 20 to 105, width 15 to 68.
- `teams`: id, name, colour, `attacks: left | right`, marker shape.
- `players`: id, team, label, shirt number, optional `role: GK | DEF | MID | FWD`.
- `keyframes`: `{ t, players: [{ id, x, y }], ball: { x, y, z? } }`. Strict: every keyframe lists every player. Times strictly increase. Positions stay inside the pitch. Ball height `z` is 0 to 30 metres and is ignored by the 2D view.
- Limits: `MAX_TEAM_SIZE_OPEN = 6`, `MAX_TEAM_SIZE_SET_PIECE = 11` (constants, never literals). At most 23 entities including the ball, 200 keyframes, 1 MB. The size check runs on bytes before parsing.
- Optional `speedLimits` per role: `{ amber, red }` in m/s with 0 < amber < red <= 11.
- Set piece fields, all optional: `setPiece { type: corner | freeKick, attackingTeam, side?, restartAt }`; `events [{ t, type: delivery | touch | header | shot, playerId, to? }]` validated against keyframes and pitch bounds; `marking [{ defenderId, targetPlayerId | zone }]`; `wall { playerIds, distance }` with a default of 9.15 m that is a setting, since small-sided formats differ; `view: full | attackingHalf`. A set-piece scenario requires the half or full pitch.
- Validate with Zod. Document the format and an example file in `docs/scenario-format.md`.

## 4b. Explainer mode (format v2.1, optional fields)

Per keyframe optional fields:

- `caption` (max 80 chars)
- `tag` (max 30 chars)
- `highlight` (playerId)
- `links` (max 12): `[{ from, to, style: solid | dashed | broken }]`
- `zones` (max 6): `[{ x, y, width, height, label, kind: space | danger }]`
- `sfx` (max 12 chars): a sound-effect word shown briefly when the keyframe becomes current.

Annotations apply from their keyframe until the next one. All ids must exist and shapes stay inside the pitch.

## 5. Playback engine

A pure TypeScript module with no React.

- Sample the scenario at any time t. Linear interpolation, optional easing. Clamp before the first and after the last keyframe.
- Derive velocity and facing per entity. At standstill a player keeps the last direction of travel. Before ever moving, a player faces their team's attack direction.
- Speed levels per segment, from average speed: ok, amber (hard sprint), red (extreme). Limits come from scenario `speedLimits`, then role defaults, then a general default. Approximate defaults, adjustable in one constants file: GK 6.5 / 8.0, DEF 7.5 / 9.5, MID 7.5 / 9.5, FWD 8.0 / 10.0, general 7.5 / 9.5. Anything above 11 m/s is always flagged unrealistic.
- Messages state the numbers: "Player 9 (FWD) averages 10.8 m/s between 4.0 and 5.0 s (limit 10.0)". Never rely on colour alone; add an icon or label.
- A "Suggest limits from this data" control lists each player's observed top average speed and applies only when the user confirms.
- Render updates run in a requestAnimationFrame loop using refs or transforms, never a full React re-render per frame. Playback time lives in a store separate from the scenario.

## 6. Board (editor and viewer)

- Pitch with players as clean figures: team colour, shirt number, facing indicator, distinct shape per team. The ball is off-white. Optional fading trail of about 2 seconds with an on/off toggle, off under reduced motion.
- Team colours: Team A red `#E5432D`, Team B blue `#4DA3FF`, both editable, with a small legend. Shirt number contrast at least 4.5:1.
- Playback: play, pause, restart, scrub bar with keyframe ticks and violation markers, speeds 0.25x, 0.5x, 1x, 2x. No autoplay under reduced motion.
- Team counters per team: minimum 1, maximum by mode (6 open play, 11 set piece), with visible reason at a limit, keyboard operable, announced through aria-live.
  - Adding a player copies a non-overlapping position into every keyframe, with the next free number.
  - Removing deletes the player from every keyframe, asking first if their movement is distinct.
  - Switching a set piece back to open play with more than 6 per side asks which players to keep and never trims silently.
- Default new scenario is 2v2 on the mini pitch. The built-in example moves from t=0 (a give-and-go against a press), labelled "Illustrative example".
- Layout generator: pure function placing N players (1 to 6) on a team's side facing its attack direction. Named presets only for 4, 5 and 6 per side (for six: 2-2-1, 2-1-2, 3-1-1 plus a goalkeeper).
- Editing features (the editor stage): drag players at the current time to create or update keyframes, add, duplicate and delete keyframes, undo and redo, formation presets, save to localStorage with Reset, JSON export and import, share link (compressed scenario in the URL hash, with a size limit), load from a user-provided https URL (size cap, validation, clear CORS error, no server proxy).
- Markers and labels are sized in screen pixels, not metres, with at least a 44 px touch target. Number-only labels, with a hide-labels toggle and details on hover and focus.

## 7. Pitch markings and set pieces

- Markings follow the Laws of the Game, in absolute metres: goal area 5.5 deep by 18.32 wide, penalty area 16.5 deep by 40.32 wide, penalty spot 11 m, penalty arc radius 9.15 m from the spot, corner arc radius 1 m.
- Draw them only when length >= 52.5 and width >= 44. Smaller pitches show boundary, halfway line, centre circle and spot.
- Templates as pure functions for 1 to 11 per side: a corner (taker at the arc, defenders on the posts, then the box, extras as cover) and a free kick (ball at the restart point, a wall of M defenders at the set distance on the line to goal, the rest spread). Tests: correct counts, inside the pitch, no overlaps, wall distance.
- Delivery drawn as a lofted arc using ball z, with a ground shadow. Marking lines between defender and target, wall highlighted, event markers on the scrub bar, and a screen-reader summary such as "Corner from the right, delivery to the far post at 2.4 s".
- Two illustrative examples (an 8v8 corner and a free kick), labelled as illustrative.

## 8. Visual design: explainer reel

- Reference: a 2D tactics explainer reel (inspiration only; no copying of branding, text or assets). Near-black ground (about `#0A0B0C`), surface about `#121415`, dark grey pitch (not green), thin white lines at about 70% opacity, faint mowing stripes at very low contrast.
- Red accent (about `#E5432D`) for the focus team, rings, key words and the primary action. Compute and report contrast for every pairing before using red for small text.
- Markers: shirt icon with number (circle optional), a distinct shape per team, a legend. Focus rings are stroke only. Links between players: solid, dashed, or broken (a gap with an X). Zones: shaded rectangles with a text label chip. Never colour alone.
- Soft red glow only behind focus rings and the hero; no other glow, blur, glass or gradients. Headlines solid off-white (`#F2EFE8`) with accent words in red.
- Captions: a big condensed headline above the pitch, a small-caps tag with a red bar above it, changing at each keyframe; a live region updated at keyframe changes only.
- Tilted view toggle (perspective look, markers upright and screen-sized), default top-down.
- Fonts (self-hosted, each with `OFL.txt` and real copyright line, credited in the README): Big Shoulders Display and Manrope only.
- Radii 2 px controls, 6 px panels, 1 px strokes, control borders at 3:1 or better, focus ring 2 px red offset (or off-white if red fails contrast), UI motion 150 to 250 ms ease-out, reduced motion respected.
- Nav: small-caps labels, red underline on the active page, full-screen mobile menu. Footer: thin red rule, three columns (project, pages, licence and repository), version from package.json, the unofficial fan project line. Only true content.
- Home hero: the tilted pitch loops the built-in explainer scenario (a pressing trap in four steps) with captions, tag, rings and a dashed line. One primary action "Open the Board". Below: Board, Set pieces, Analyser ("In development"). Reduced motion: paused on the first frame with a play button.

## 8b. Backdrop and goals

- A `<Backdrop />` component (SVG and CSS) renders the comic-panel art band across the top 25 to 30% of the stage on the Board, Tactical Lab and the Home hero: a sky band (#14161A), a saturated red crescent moon (#E5432D, not dimmed) cut from two circles, a hard-edged cloud polygon (#1E2127, thick #000 outline), a stand silhouette with thick ink outline and a halftone-dot crowd (an SVG pattern), and two floodlight pylons with flat beam polygons at 6% opacity over the pitch. Flat colours use the reel tokens plus two muted stand tones (#1c2126, #242a32); the ground stays near-black (#0a0b0c) so the pitch and markers read clearly. Nothing decorative sits beside the goals or over the pitch except the beams. Detail layers (clouds, beams) hide below 480 px. All layers are static with no per-frame work.
- Screentone: a faint halftone dot pattern in the panel corners, revealed by a fade mask (the only gradient allowed), decorative and aria-hidden.
- Goals: two posts, a back frame just beyond the goal line, and a faint cross-hatch net at each end of the pitch. Goal width comes from one pure, tested function (`goalWidth`, src/lib/pitch/goals.ts): 7.32 m on pitches at least 44 m wide, otherwise proportional with a documented 2 m minimum.
- A 4 m margin sits around the pitch in the viewBox so the goals are visible outside the lines. Pointer conversion (`clientToPitch`) accounts for the viewBox origin, so it stays correct in top-down and tilted views; players and the ball are clamped to the pitch, not the margin.
- Contrast over the backdrop: pitch lines 7.60:1 (pitch) / 9.71:1 (ground), goal posts 13.85:1, marker 4.85:1 over ground; the net is faint (2.25:1) and aria-hidden by design. Number-on-marker is 3.54:1, limited by the fixed Team A red (#E5432D).
- A speed-line CSS animation (300 ms) plays on caption change and is disabled under prefers-reduced-motion. Detail layers hide below 480 px. All layers are static with no per-frame work.

## 9. Accessibility

- The pitch SVG uses `role="group"` with an aria-label, not `role="img"`. Every marker has an accessible name (team, number, role, state).
- All controls and markers work from the keyboard. Arrow keys move a selected marker with a visible step size.
- A visually hidden text summary updates at keyframe changes, not every frame.
- Check contrast and focus on every new element.

## 10. Build order

Each step is one branch, reviewed in the browser, then merged locally and pushed by the owner.

1. Cleanup from `main`: report first, then remove Dream XI, Universe, club and player data, `scripts/build-clubs.ts`, and the Wikipedia and Wikidata attribution. Keep the Pitch, formations (reduced to formations only), AI Coach, fonts and licence. Fix every `tsc` error.
2. Spec update (this document).
3. Format v2 and engine, with tests.
4. Board 2D renderer, playback, speed warnings, accessibility.
5. Small-sided mode: counters, pitch presets, layout generator, 2v2 example with trail.
6. Drag and colours.
7. Explainer mode.
8. Set pieces.
9. Redesign (section 8).
10. Editor (section 6).
11. Analyser and later features (section 12).

## 11. Known pitfalls

- Drag bug seen before the reset: pressing a marker made it vanish below the screen, with mouse and touch. Likely causes: the pointer-to-pitch conversion ignoring the viewBox origin in the attacking-half view, no grab offset, leftover fixed 105x68 assumptions. Fix by extracting a pure conversion function (client x and y, SVG rect, viewBox x, y, width, height, preserveAspectRatio to metres), writing failing tests first for a normal viewBox, a cropped viewBox with a non-zero origin and each pitch size, storing a grab offset on pointer down, using `setPointerCapture` and `touch-action: none`, and no CSS transition on a marker during a drag. A press without movement must never change a position.
- Agents have over-claimed ("nothing I couldn't view", "missing: nothing"). Ask for file, line and test name for each claim.
- Windows line endings: keep `.gitattributes` with `* text=auto eol=lf`.
- Check the active branch with `git branch --show-current` before every agent task.
- Add `.wrangler/` and `dist/` to `.gitignore`.

## 12. Later features

- Metrics as pure tested functions with a small SVG chart: team width and length, centroid, compactness (convex hull area), defensive line height defined relative to team size, maximum speeds, then pitch control (Voronoi style) and heatmaps.
- AI Coach reworked to explain computed metrics, with its response validated (every slot or entity exactly once, shared length constants for client and server, rate limit, spending cap, key only on the server).
- 3D view with `three`, loaded lazily so the home page stays fast: procedural humanoid figures with a run cycle driven by speed, camera presets (broadcast, top-down, free orbit), reading the same scenario. Real motion-capture clips and skinned models only if funds allow, after checking licences (CC0 packs are the safest).
- Video-based tracking is a separate, large computer-vision project. Not part of this plan.

## 13. Licensing and data notes

- Code is MIT. Fonts are SIL Open Font Licence 1.1 with their own licence files.
- No club crests, logos or player photos.
- API Ninjas was rejected: its free-tier terms forbid making output available to third parties.
- football-data.org is the only live data option considered. Before using it, confirm free-tier squad coverage and public-display terms by email, keep the key in a server environment variable (never in the repo), show its attribution line, and do not commit data snapshots.

## 14. Backups

- After every reviewed step, push every branch yourself with `git push -u origin <branch>`, or push all branches to a private backup remote.
- Keep the project folder outside locations a reset may wipe. Never commit `.env`.
