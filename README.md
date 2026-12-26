# Japan taxi fare

Estimates the metered taxi fare between two places in Japan, in ten languages, with a Japanese card to show the driver. One static page, no account, no ads, no tracking code.

- Works for pick-ups anywhere in Japan: 75 fare areas, assigned by municipality.
- Fares were last checked on 26 December 2026. They live in `src/data.js`, each with its source, and are not updated automatically.
- In places where no published rate was found, the page uses the nearest area in the same prefecture and says so. These are marked `~` in `geo/build_geo.js`.
- Results are estimates. The taxi meter decides the final price. Not affiliated with any taxi company.

## Edit

Change the files in `src/`, then run `python3 build.py` to rebuild `index.html`. Test with `node --test`. To move a municipality to another fare area, edit `geo/build_geo.js` and follow the steps at its top.

## Outside services

Coordinates of the chosen places, including the visitor's location if they share it, go to [Photon](https://photon.komoot.io) for address search and to [FOSSGIS OSRM](https://routing.openstreetmap.de/about.html) for road distance. Both are free shared services with usage limits, so move to a paid or self-hosted service if traffic grows. If they fail, the page falls back to its built-in places and a straight-line estimate.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).

Area outlines: made by processing National Land Numerical Information (Administrative Zones), Ministry of Land, Infrastructure, Transport and Tourism (https://nlftp.mlit.go.jp/ksj/), using the simplified files by SmartNews Media Research Institute.
