# Full NT geography import — checkpoint

The Galilee UI is unchanged. The next stage is a deterministic, source-derived
candidate index, not individual AI-generated site research.

Run `python3 scripts/build-nt-geography.py`. The importer downloads the pinned
OpenBible ancient-place JSONL once into a revision-specific cache, filters all
27 NT books, cross-checks references against existing chapter verse IDs, and
generates a compact offline JSON index. The workflow
`nt-geography-index.yml` publishes the generated candidate index and coverage
counts as a build artifact; no reader data is modified.

Preserve alternative identifications, source scores (not percentages),
coordinate types, geometry identifiers, unresolved names and versification
exceptions. Coordinates for regions are representative, not exact sites.
Verse references originate in an English-translation-based dataset and must
be checked against the Greek before asserting exact word occurrences.
No source Bible quotations, images or geometry polygons are copied here.
Source: OpenBible.info Bible Geocoding Data, CC BY 4.0; OSM-derived data
where applicable is ODbL 1.0. See geography/README.md for attribution.

Next: inspect the workflow result and counts; review unresolved or unmatched
references and candidate-coordinate coverage; adapt the existing atlas and
reader to the generated index, then verify with representative NT verses.
Keep data import and browser integration separate, and do not re-review the
certified translations for this project.
