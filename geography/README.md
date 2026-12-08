# DGTBible geography laboratory — Galilee pilot

This standalone pilot is not part of the Bible reader, service worker, or protected translation. It uses a Web Mercator projection, source geometry, selectable ancient-place candidates, pan/zoom, and optional live terrain shading. Modern landscape is not a reconstruction of ancient water levels or borders.

## Sources and licenses

- Place coordinates: [OpenBible.info Bible Geocoding Data](https://github.com/openbibleinfo/Bible-Geocoding-Data), pinned revision `7eb18a5ee62f27b9b93bd6689ea272d76dd23b8f`, original GeoJSON from `geometry/af2161c.geojson`, `a91b732.geojson`, `af75e9e.geojson`, `ac9adc9.geojson`, `m0438ff.geojson`. CC BY 4.0, https://creativecommons.org/licenses/by/4.0/. The bundled JSON extracts point coordinates, selected verse examples, identification labels and rounded confidence values from the corresponding public identification pages; it does not copy copyrighted Bible quotations. Magdala is context only. Bethsaida is the dataset's Bethsaida 1, not its separate Bethsaida 2 record.
- Lake polygon: OpenBible.info modern Sea of Galilee geometry `geaba15.geometry`, extracted without simplifying the shoreline. OSM-derived data are separately attributed to OpenStreetMap contributors under ODbL 1.0 (https://opendatacommons.org/licenses/odbl/1-0/); https://www.openstreetmap.org/copyright. Geometry is bundled as a separate field. No commercial basemap tiles are used.
- Terrain: [Mapzen Terrain Tiles on AWS Open Data](https://registry.opendata.aws/terrain-tiles/), public Terrarium PNGs at z11. SRTM and GMTED2010 courtesy of the USGS; global ETOPO1 courtesy of NOAA. [Source-specific attribution](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). Terrain is dynamically shaded and colored for display, not presented as unmodified source. It is not bundled or permanently cached in this pilot. If the browser cannot fetch or decode it, the map remains functional with flat colors and verified source geometry.
- Original code: repository MIT license.

## Verification

Run `node geography/test.mjs` and `node --check geography/atlas.mjs`. Serve the repository with `python3 -m http.server 8000` and open `/geography/`. The pilot has no API key and no third-party JavaScript dependency. The source coordinates and geometries are real, but the browser terrain availability, cartographic rendering, mobile behavior and ancient-site interpretation still require user evaluation. Reference links currently open the Bible reader with the reference visible in the link label; verse-specific navigation and occurrence-level linkage are not yet implemented.

Next: verify the visual prototype, package a regional elevation raster for offline use, then develop a pinned full-NT verse-to-place index and link it to exact source occurrences. Do not modify reviewed NT records.
