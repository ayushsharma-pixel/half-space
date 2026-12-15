# Scenario format v2

Coordinates are metres. Origin top-left. See docs/SPEC.md section 4.

## Explainer mode (format v2.1, optional fields)

Per keyframe optional fields:
- `caption` (max 80 chars): headline text shown above the pitch
- `tag` (max 30 chars): small-caps tag with accent bar
- `highlight` (playerId): player to show a focus ring on
- `links` (max 12): `[{ from, to, style: solid | dashed | broken }]` — lines between players
- `zones` (max 6): `[{ x, y, width, height, label, kind: space | danger }]` — shaded rectangles with label chips

Annotations apply from their keyframe until the next one. All ids must exist and shapes stay inside the pitch.