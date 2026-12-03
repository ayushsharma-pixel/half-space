# Data sources & attribution

## Clubs

Club rosters for the 2026–27 season are taken from the actual Wikipedia season pages:

- Premier League: https://en.wikipedia.org/wiki/2026–27_Premier_League
- La Liga: https://en.wikipedia.org/wiki/2026–27_La_Liga
- Serie A: https://en.wikipedia.org/wiki/2026–27_Serie_A
- Bundesliga: https://en.wikipedia.org/wiki/2026–27_Bundesliga
- Ligue 1: https://en.wikipedia.org/wiki/2026–27_Ligue_1
- UEFA Champions League (league phase): https://en.wikipedia.org/wiki/2026–27_UEFA_Champions_League

Club metadata (country, stadium, founded year, Wikipedia URL, Wikidata ID) is resolved from Wikidata sitelinks only. No Wikipedia URLs are constructed or guessed — a club without a Wikidata sitelink has `wikipediaUrl`, `stadium`, `founded` and `wikidataId` omitted.

## Licences

- Wikidata data: CC0 1.0 Universal (public domain dedication).
- Wikipedia season-page text and club lists: CC BY-SA 4.0 (Attribution-ShareAlike). Attribution required.

## Attribution

Club data in this project uses Wikidata (CC0) and Wikipedia (CC BY-SA 4.0) content. Half-Space is not endorsed by or affiliated with Wikidata, Wikimedia Foundation, UEFA, or any football club, league, or competition.

## Unverified fields

Some clubs could not be matched to a verified Wikidata entry. Those clubs appear with `league` set but `wikipediaUrl`, `stadium`, `founded`, and `wikidataId` omitted. They are not errors — they are deliberately incomplete pending Wikidata verification.

## No live API

No live football API is integrated. Club data is generated statically from `scripts/build-clubs.ts` and committed to `src/data/clubs.json`. No player photos or club crests are hosted or linked, as no free-tier source explicitly permits them.

### Live squad APIs evaluated (not used)

- **API Ninjas Football API**: Free tier Terms §3.1 prohibits sharing/distributing Output to third parties — cannot display squad data publicly.
- **football-data.org**: Squad data requires "Free + Deep Data" (€29/mo) or higher; Terms §9.1 restricts referencing player/squad data after subscription cancellation.
