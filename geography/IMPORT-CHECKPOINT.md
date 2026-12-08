# Full NT geography import — checkpoint

Verified first complete import: 178 geographical records, 715 verses, 1,017
verse/place associations, zero unmatched verse references (7,939 NT verse
records); [successful workflow](https://github.com/darethehair/DGTBible/actions/runs/48100938921).

v0.130 connects the generated source-derived index to the existing reader and
atlas, builds wider pinned Natural Earth context automatically, adds a searchable
place list and current-verse filtering, and caches generated data when available.
The Galilee pilot remains the fallback. Pages now generates and tests both datasets
before publishing. No certified translation or alignment changes.

For local testing run:
```
python3 scripts/build-nt-geography.py
python3 scripts/build-nt-atlas-context.py
node geography/test.mjs
node geography/test-nt-atlas.mjs
python3 -m http.server 8000
```
The generated data is not a manually Greek-verified occurrence index. Source
scores are not probabilities; regional representative coordinates are not
precise sites. Full source geometry for regions and roads, terrain beyond the
Galilee pilot, and real-browser acceptance testing remain outstanding.
Next: confirm CI and deployed assets, inspect representative maps (Rome,
Athens, Jerusalem, Capernaum, multiple locations), then review ambiguous
associations and exact Greek occurrence links in targeted batches.
Do not repeat completed translation reviews or import work.
