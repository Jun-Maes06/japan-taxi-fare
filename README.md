# Japan taxi fare

Estimates the metered taxi fare between two places in Japan, in ten languages, with a Japanese card to show the driver. One static page, no account, no ads, no tracking code.

- Covers pick-ups in 11 areas: Tokyo 23 wards, Chiba/Narita, Yokohama/Kawasaki, Kyoto, Osaka, Kobe, Nagoya, Sapporo/Otaru, Hiroshima, Fukuoka and Okinawa main island.
- Fares were last checked on 25 December 2026. They live in `src/data.js`, each with its source.
- Results are estimates. The taxi meter decides the final price. Not affiliated with any taxi company.

## Edit

Change the files in `src/`, then run `python3 build.py` to rebuild `index.html`. Test with `node --test`.

## Outside services

Coordinates of the chosen places, including the visitor's location if they share it, go to [Photon](https://photon.komoot.io) for address search and to [FOSSGIS OSRM](https://routing.openstreetmap.de/about.html) for road distance. Both are free shared services with usage limits, so move to a paid or self-hosted service if traffic grows. If they fail, the page falls back to its built-in places and a straight-line estimate.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).
