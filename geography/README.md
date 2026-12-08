# DGTBible geography laboratory — Galilee pilot

The Galilee pilot is available as a standalone atlas and as an optional Study-mode map dialog for its ten explicitly indexed verse/place associations. The service worker caches the atlas shell and source geometry, but not live terrain. No protected translation or alignment records are changed. It uses a Web Mercator projection, source geometry, selectable ancient-place candidates, pan/zoom, and optional live terrain shading. Modern landscape is not a reconstruction of ancient water levels or borders.

The same map now supports continuous zoom from the local Galilee detail to a broad eastern Mediterranean / Near East view, with Local, Region, Wide and Locate controls. The selected ancient identification remains highlighted at wider scales while other local markers are suppressed to limit clutter. Modern reference cities are context only and are not linked to Bible verses.

## Sources and licenses

- Wider land, lakes and city context: [Natural Earth 1:50m](https://www.naturalearthdata.com/downloads/50m-physical-vectors/), public domain, pinned [v5.1.2](https://github.com/nvkelso/natural-earth-vector/tree/f1890d9f152c896d250a77557a5751a93d494776), `geojson/ne_50m_land.geojson`, `ne_50m_lakes.geojson`, and `ne_50m_populated_places.geojson`. Bundled `context.json` contains polygons clipped to 7°E–53°E, 22°N–48°N and rounded to five decimal places, plus selected modern city centers. It is offline-capable and intentionally shows no modern political borders. Regional labels are cartographic context, not historical boundary reconstructions. Wider views use flat colors; local relief is still live.

- Place coordinates: [OpenBible.info Bible Geocoding Data](https://github.com/openbibleinfo/Bible-Geocoding-Data), pinned revision `7eb18a5ee62f27b9b93bd6689ea272d76dd23b8f`, original GeoJSON from `geometry/af2161c.geojson`, `a91b732.geojson`, `af75e9e.geojson`, `ac9adc9.geojson`, `m0438ff.geojson`. CC BY 4.0, https://creativecommons.org/licenses/by/4.0/. The bundled JSON extracts point coordinates, selected verse examples, identification labels and rounded confidence values from the corresponding public identification pages; it does not copy copyrighted Bible quotations. Magdala is context only. Bethsaida is the dataset's Bethsaida 1, not its separate Bethsaida 2 record.
- Lake polygon: OpenBible.info modern Sea of Galilee geometry `geaba15.geometry`, extracted without simplifying the shoreline. OSM-derived data are separately attributed to OpenStreetMap contributors under ODbL 1.0 (https://opendatacommons.org/licenses/odbl/1-0/); https://www.openstreetmap.org/copyright. Geometry is bundled as a separate field. No commercial basemap tiles are used.
- Terrain: [Mapzen Terrain Tiles on AWS Open Data](https://registry.opendata.aws/terrain-tiles/), public Terrarium PNGs at z11. SRTM and GMTED2010 courtesy of the USGS; global ETOPO1 courtesy of NOAA. [Source-specific attribution](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). Terrain is dynamically shaded and colored for display, not presented as unmodified source. It is not bundled or permanently cached in this pilot. If the browser cannot fetch or decode it, the map remains functional with flat colors and verified source geometry.
- Original code: repository MIT license.

## Verification

Run `node geography/test.mjs` and `node --check geography/atlas.mjs`. Serve the repository with `python3 -m http.server 8000` and open `/geography/`. The pilot has no API key and no third-party JavaScript dependency. The source coordinates and geometries are real, but the browser terrain availability, cartographic rendering, mobile behavior and ancient-site interpretation still require user evaluation. Reference links now open the exact verse. The Study-mode links select the corresponding place in the atlas. These are verse-level pilot associations only, not occurrence-level annotations or a complete NT index. The full atlas remains accessible directly and the dialog does not fetch the atlas until opened.

Next: verify wide/local transitions and the reader dialog in a real browser, package regional elevation rasters for offline use, then develop a pinned full-NT verse-to-place index and link it to exact source occurrences. Do not modify reviewed NT records.

## Full New Testament atlas (v0.130)

The build now generates the independent NT candidate index and a wider Natural Earth 1:50m context from the same pinned public-domain revision. Study mode shows source-associated places for the current verse; the atlas supports searching all imported records and selecting alternative identifications. Source scores are not probabilities, and verse associations have not yet been individually verified against Greek occurrences. Region/road coordinates are representative points, not historical boundaries. Local relief remains Galilee-only. Generated assets are cached when available; the original pilot remains an offline fallback. See [import checkpoint](IMPORT-CHECKPOINT.md).

## Regional shaded relief (v0.132)

`python scripts/build-nt-atlas-relief.py` uses Mapzen Terrarium z6 elevation (existing attribution above; USGS/SRTM/GMTED and NOAA/ETOPO1), assembles and shades a modern elevation mosaic in Web Mercator, and packages a PNG for offline use across the full NT atlas. Install Pillow and NumPy to run the build locally. The browser clips the image to Natural Earth land polygons and restores the water overlay; the detailed Galilee relief is retained when available. The map is modern, generalized elevation, not ancient shoreline reconstruction. The regional raster is derived from the public terrain tiles at build time, not dynamically fetched while zooming.

## Greek reference verification (v0.133)

`review-decisions.json` records explicit Greek reference reviews and excludes demonstrably wrong associations. `scripts/review-nt-geography.py` builds the forward and reverse review queue from independent TAGNT location morphology and the existing protected alignment, then optionally publishes only documented corrections and per-link review status. Automated match candidates are provisional. Multiple-place verses now support a single fitted map of all associated places. Source scores and coordinates remain independent of Greek reference verification.
