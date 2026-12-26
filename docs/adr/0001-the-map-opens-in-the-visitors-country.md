# 0001. The map opens in the visitor's country and language

- Status: accepted by the owner on 2026-12-26, with [ADR-0016 of the organisation](https://github.com/flisk-sh/.github/blob/main/docs/adr/0016-the-browser-picks-the-language-the-country-picks-the-cities.md)
- Date: 2026-12-26

## Context

The map opened on Ljubljana for everybody. Of 1,513 counted page views up to 2026-12-26, 2 came from Slovenia. The page was in English, with Hindi at `/hi/`.

## Decision

- The map opens on the main city of the visitor's country, and up to six main cities are buttons next to "Day out ideas". A link with a place or a view still wins.
- The main city is the capital, unless another city is more than twice as big: Paris and Kyiv, but New York and Istanbul. The other cities follow by the number of people inside the city.
- The list is `src/cities.js`, made by `scripts/cities-build.js` from Natural Earth, which is public domain and has the names in our languages.
- When the country is unknown (Tor, some private networks) the map shows the world, and there are no city buttons.
- Dutch, German and Ukrainian join English and Hindi. `/` follows the visitor; `/nl/`, `/de/`, `/uk/` and `/hi/` are always their own language (`src/lang.js`).

## Options

| Option | Why (not) |
| --- | --- |
| **Main cities from a list in the Worker** | Chosen. No request, no wait, no third party. |
| Open on the visitor's own town (Cloudflare guesses that too) | Often the town of the provider, and it feels like being watched. The location button does it when asked. |
| Ask the browser for the position | A permission question before the visitor has seen anything. |
| Ask a places service | One more request for every visitor, for data that hardly changes. |

## Consequences

- City sizes are Natural Earth's and some are old. A wrong order is corrected in `scripts/cities-build.js`, not in the list.
- Turn-by-turn sentences and their voice stay English in every language.
