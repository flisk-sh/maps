# 0002. An opened place becomes one word of a list, or nothing

Status: accepted, December 26, 2026. Follows [flisk-sh/trends ADR 0007](https://github.com/flisk-sh/trends/blob/main/docs/adr/0007-search-maps-and-library-count-one-topic-from-a-list.md), which has the reasons and the other options.

`public/topics.js` looks up the kind of an opened place ("Museum"). The whole kind has to fit. It is given only the kind, so the name, the address, the point and the town cannot get in. Kinds that say something about a person are left out: doctors, pharmacies, places of worship, schools, bars, casinos, banks and offices.

The word is in `data-flisk-topic` on `<html>`. The tracker sends it once, in the message about scrolling that goes out anyway when the page closes, and never with Do Not Track or Global Privacy Control. So there is no new request.

## Consequences

- A mistake in the list can show a wrong general word. It cannot show which place somebody opened, or where.
- The list is made by hand, so a kind that is not in it gives nothing. We do not count how often nothing matched.
- Analytics has the same ids and drops every other. A new word needs both, and a look at what it could say about a person.
