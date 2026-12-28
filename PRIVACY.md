# Privacy

<!-- gel:privacy facts=d70d2634 -->

This page says what this app stores and who it talks to. GEL wrote it from what the code does, so it only lists what the code shows. Where GEL could not read a fact, the page says so.

## What is stored

The database holds these tables and fields:

- `calls`: n, tool
- In `REPORTS`: each road report that somebody sends, with its kind, place and time. It counts for 3 to 12 hours, and an expired one is removed when the next report comes in. To limit how many reports one person sends, a hash of the sender's IP address is kept with the times of their reports, and deleted an hour after their last one.
- In `VISITS`: how many visits came from each country and region, and the day of the last one. No IP address and nothing about one person.
- In `COUNTER`: how often each MCP tool was called.

Durable Object: `COUNTER`, `DAILY`, `REPORTS`, `VISITS`. It is in use, but GEL could not read what is kept in it.

In the browser, `localStorage` (stays on the device until cleared): `flisk-maps-dayout`.

The code that uses them, read on December 26, 2026, keeps this:

### Topics

The page turns the kind of a place you open into one word from a fixed list, such as "cafe" or "museum", or into nothing. It looks up the kind and nothing else. When you leave the page, that word goes to analytics.flisk.si with the message about scrolling that is sent anyway. The name, the address, the point on the map, the town and the country do not go with it. Analytics counts how many different people met a word on one day. From 5 people on, that number is public on [trends.flisk.si](https://trends.flisk.si). It is stored without your town, country, browser or the time ([its privacy page](https://github.com/flisk-sh/analytics/blob/main/PRIVACY.md)).

Nothing is sent when your browser sends Do Not Track or Global Privacy Control. A doctor, a pharmacy, a place of worship, a school or a bar gives nothing. The list is in [public/topics.js](public/topics.js).

Also in the browser, `sessionStorage` (gone when you close the tab): the places found near the spot where you plan a day out.

## Cookies

The app sets this cookie:

- `flisk_lang`: kept for 365 days

## Other services

The code calls or loads these hosts:

- analytics.flisk.si
- api.open-meteo.com
- flisk.sh (a script: flisk.sh/a.js)
- flisk.si (a script: flisk.si/assets/bar.js)
- icons.duckduckgo.com
- maps.flisk.si
- maps.mail.ru
- overpass-api.de
- overpass.private.coffee
- server.arcgisonline.com
- tiles.openfreemap.org
- routing.openstreetmap.de: for directions, our server sends it the start and the destination. It does not get your IP address.
- search.flisk.si: your browser sends it what you search for and the points you choose on the map.

The typeface, Flisk Sans, loads from GitHub (raw.githubusercontent.com, with its stylesheet from flisk.si), so GitHub receives your IP address.

Two more get something you enter:

Where we have no list of places for an area, your browser asks a public Overpass server for them. That server receives your IP address and the area.

## Signing in

GEL found nothing here in the code it can read.

## What is public

GEL found nothing here in the code it can read.

## Contact

Questions or a request to remove your data: open an issue at https://github.com/flisk-sh/maps/issues.

Last generated: 2026-12-28

<!-- gel:wrote 0431cd8e 399c5dee 54135730 effc03e1 d486fe0b c43221f9 bacbaf56 3ec476a8 63b0c380 3baf2d24 6678c2c7 752380ae bab86649 5b3d8356 b3b64530 201e0b66 ef758c01 ccd54f30 7eff60b3 afd9f41b b44c2668 cdd39eb2 ad65c603 780c9a20 84cb2cdf f3f89b96 834b1946 79737c4f c7dfc554 b326460d -->
