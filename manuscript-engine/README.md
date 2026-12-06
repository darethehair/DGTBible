# DGTBible manuscript engine

The recovered Phase 1 engine provides normalized geometry, grouped crops, providers for Leningrad, Alexandrinus and Sinaiticus, deterministic ink detection and stale-request suppression. The original v9 Sinaiticus physical-line walk is ported to scripts/build-sinaiticus-index.py for compact per-book lookups (rather than sending a 52 MB XML file to a phone). No runtime AI. The manuscript feature is independent of the Bible translation, optional, and initially off.

## Source rights and attribution

- A Transcription of the Codex Sinaiticus, v1.95 (30 August 2024), Codex Sinaiticus Project / Institute for Textual Scholarship and Electronic Editing, University of Birmingham. Pinned revision af1633b5102cbe6200e79053cc618ac447e1bb16, XML blob 29cc37dcaa2216d16a5a6945c05e5813e147fb96. The XML header permits noncommercial reuse with attribution and ShareAlike. The derived verse-to-physical-line index under manuscript-engine/data/ is licensed CC BY-NC-SA 3.0 (https://creativecommons.org/licenses/by-nc-sa/3.0/). The XML text itself is not redistributed.
- Photographs: Codex Sinaiticus Project, via Theosis Library, which identifies the scans as CC BY-NC-SA 3.0 (academic/scholarly use). See https://theosislibrary.com/sources/ and https://codexsinaiticus.org/. No photograph is bundled; crops display a remote photograph with an approximate physical-line viewport and full-page access. The manuscript feature is for noncommercial scholarly study. The third-party rights apply to manuscript material, not the independently authored application.
- Leningrad and Alexandrinus adapters remain inactive; their coordinates and photograph redistribution permissions must be verified before deployment.

## Index and photo discovery

The generator checks the pinned Git blob, maps all 27 NT book identifiers and preserves physical reading order and source verse numbering; omitted, unlocated or differently numbered verses are not fabricated. Correction-only readings are labeled. Theosis public chapter pages supply exact folio photograph URLs, with a bounded fallback based on the XML's British Library folio number and actual page identity. Missing photographs are reported, not replaced by unrelated pages. Ink detection is attempted only on canvas-readable images; otherwise the original v9 calibration/estimated geometry is labeled approximate. Whole manuscript lines can include neighboring words.

Build and check: python3 scripts/build-sinaiticus-index.py; python3 scripts/build-sinaiticus-index.py --verify; node manuscript-engine/test.mjs. The Pages workflow builds/caches derived index files, preserving its existing baseline guards. Indexes and photos are requested by the application only when the user enables the manuscript panel. Bible text, audio, alignment and offline PWA caches remain independent.

When cross-origin pixel access is unavailable, unknown folios use conservative horizontal envelopes to reduce clipping. Folio Q80-2v (BL 248v) has a four-column calibration measured from the published photograph: https://theosislibrary.com/assets/scans/sinaiticus-folios/john-4-Q80_2v_B524.jpg. These are approximate whole-line regions, not word-exact boundaries. Ink detection remains preferred when available.
