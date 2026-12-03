# DGTBible

Original-language New Testament PWA featuring the **DGT — Direct Greek Translation**.

## Open the app

**[Launch DGTBible on GitHub Pages](https://darethehair.github.io/DGTBible/)**

Read directly in your browser or use its **Install app** or **Add to Home Screen** option where supported. For a local static copy, run `python3 -m http.server 8000` from the app directory and open `http://localhost:8000/`. See the [reviewed baseline guide](baseline/README.md) for release downloads and checksum verification.

## Current edition

- Installable static PWA with no API key or runtime AI cost.
- **All 27 New Testament books are complete** with SBLGNT Greek, transliteration, literal Greek-order English, fresh DGT English, and linked alignment data.
- **SBLGNT** Greek base text, licensed under CC BY 4.0.
- DGT English translation stored locally alongside each verse.
- Linked Greek/transliteration/literal/DGT highlighting across the completed books, assisted by pinned STEPBible TAGNT word data.
- Study, Chapter, Compact, Chronological, and custom Passage reading modes with remembered layer preferences.
- Word/phrase concordance for exact Greek, transliteration and DGT English, with occurrence highlighting; verified Strong's number lookup (e.g. `G0026`) and related Greek inflections.
- Grammar overlays with explanatory popups, independent Greek/English font and size settings, and Standard/Wide/Full reader widths.
- Optional inline verse numbers under Appearance for Compact and Chronological modes for clean text copying; the preference is remembered.
- Light, dark, and system themes with a remembered preference.
- Amber daggers beside selected textually disputed passages open manuscript notes in supported reading views.
- Direct verse lookup (`John 1:18`) and shareable links; enter a range (`John 18:36–37`), cross-chapter selection or comma-separated references to open Passage mode with selectable aligned layers (up to 500 verses).
- Offline cache through a service worker; core Scripture and alignment data are local and do not depend on STEPBible at runtime.
- GitHub Pages workflow included.

## Word and phrase study

Open **Word study / Concordance** to type a word or phrase, or pick a word from an aligned verse. Exact searches ignore case and accents, match consecutive words in order within a verse, and ignore intervening punctuation. Original-language results highlight corresponding directly aligned English occurrences. Search directly by Strong's Greek number (e.g. `G0026` for ἀγάπη), or select a Greek word to inspect its verified Strong's number, gloss and grammatical morphology and find related inflections. Related inflection and Strong's searches accept one word or identifier at a time. Lexical and grammar data are derived from verified pinned TAGNT tokens; uncertain matches are excluded.

## Recorded audio

Open **Recorded audio** and press **Play**. Study defaults to the displayed verse. Chapter and Compact default to the displayed chapter; Chronological defaults to the displayed event's ranges, and Passage defaults to the custom selection. You can also enter a verse range, a chapter range, a book, or a comma-separated selection.

The player shows which verses are available for the selected narrator. It highlights the narrated verse with background shading, without an audio underline or outline, can scroll it into view, and remembers narrator, speed, and auto-scroll preferences. Unrecorded verses are skipped and counted. Playback requires an Ogg Opus-capable browser and a network connection for uncached recordings.

All voices in DGTBible’s New Testament audio were generated with Kyutai’s [Pocket TTS](https://github.com/kyutai-labs/pocket-tts). The custom cloned voice was also created using Pocket TTS’s voice-cloning code. The [DGTBible-Audio repository](https://github.com/darethehair/DGTBible-Audio) hosts the New Testament recordings and lists optional narrator ZIP downloads.

## Offline audio

Open **Offline audio** to save a chapter, book, today’s assignment, the next seven days, or a complete narrator. Choose a narrator and review the download size before confirming. Sizes are estimated from file-size samples when the library has no per-file size metadata. The app caches Scripture on installation and streams recordings on demand by default.

Downloads stay in this browser across app updates. Pause or cancel at any time, and use **Resume** after reopening the app to continue an unfinished job. Removing a selection or narrator reclaims local storage. Playback automatically uses a saved recording when available and streams when online. Missing offline recordings stay unread in reading plans. The browser can evict local data, especially when space is low.

**Refresh library** picks up new recordings and any available version metadata. **Check downloads for changes** compares the saved and online audio when the inventory lacks checksums. That check uses network data. **Update affected recordings** replaces only recordings identified as changed.

Under **Offline audio → Personal narrators**, import, export, or remove a local narrator ZIP. Personal narrators appear in the audio player and reading plan settings. See the [open package format](docs/narrator-package-v1.md) for compatibility, validation and generator export.

## Chronological reading and plans

**Chronological** shows the New Testament in approximate historical order, with event headings, one reference per passage block, Compact-style paragraph breaks, and optional clickable inline verse numbers. Use the timeline below each passage to jump between eras. Select a verse reference to study it in the original book. The app remembers where you were in the chronological sequence. Parallel Gospel accounts remain separate. See the [chronology methodology](chronology/README.md) for sources and disputed placements.

Select **Today’s reading** to open your assignment at the first unread verse. If you have no plan, the shortcut opens **Reading plans**, with a 90-day chronological plan selected. You can create a canonical or chronological plan. Choose a start date and 30, 60, 90, 180, 365, or a custom number of days. The app balances daily assignments by DGT English word count. Reading and listening times are estimates. Progress is saved in this browser. Use **Export progress** to make a JSON backup, **Import progress** to restore it, or **Remove plan** to clear the active plan and its progress after confirmation.

Mark the selected verse, individual verses from the assignment list, or an entire assignment complete, review earlier days, or reschedule unread verses through a chosen completion date. With **Reading with audio**, the player queues the unread verses in assignment order and credits a verse after its recording finishes. Missing recordings remain unread. The plan and cached Scripture work offline.

## Translation method

DGT is a fresh English translation created directly from the original-language text with AI assistance. It aims to preserve wording, structure, repetition, and theological vocabulary while remaining readable English. Difficult or textually significant readings should be checked against modern critical editions and manuscript evidence rather than silently normalized.

The embedded Greek text is the **SBL Greek New Testament (SBLGNT)**, a modern critically edited Greek New Testament. SBLGNT is © 2010 Society of Biblical Literature and Logos Bible Software and is licensed under **CC BY 4.0**.

For word-level alignment and lexical metadata, DGTBible also uses a pinned authoring snapshot derived from **STEPBible TAGNT**, likewise under **CC BY 4.0**. The snapshot is stored locally in this repository, so the app does not depend on STEPBible being online. See [source notices](NOTICE.md) for exact revisions, attribution, and license links.

DGT translation and notes are separate original project content.

## Old Testament companion

[DGTBible-OT](https://github.com/darethehair/DGTBible-OT) has a separate [experimental reader](https://darethehair.github.io/DGTBible-OT/) for Hebrew MT and Greek LXX, with Biblical Aramaic support. Its ongoing translation is not part of the reviewed NT baseline.

## Status

The complete New Testament is available as a reading and study edition. The [reviewed baseline](baseline/README.md) documents the release and chapter review evidence.

DGT is an independently produced study translation with AI assistance. It has no formal peer review as a critical edition.

## Licensing

- **Original DGTBible app code** is available under the [MIT License](LICENSE).
- **Original DGT English translation, notes, and project documentation** are available under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/) (CC BY 4.0). Credit **DGTBible contributors** and link to this project when reusing them. The narrator ZIP specification carries the same license.
- **Third-party material** retains its own terms. See [source notices](NOTICE.md) for SBLGNT, STEPBible TAGNT, and zip.js.
- **Hosted audio recordings** have separate terms in the [DGTBible-Audio repository](https://github.com/darethehair/DGTBible-Audio#licensing).

## Data validation

GitHub Actions validates the generated New Testament data before deployment. The checks include chapter/verse coverage, alignment reconstruction, source-ID integrity, semantic alignment sanity, structural hover breadth, and corpus-level checks for suspicious missing or overly broad links.

Reviewed exceptions and precision repairs are stored explicitly so later regeneration does not silently discard earlier human-reviewed decisions. Ambiguous cases are preferred as unlinked or explicitly supplied English rather than being forced into misleading Greek-word links.

The [read-only editorial wording scan](.github/workflows/nt-editorial-scan.yml) also checks all three running-text layers for accidental grammatical/editorial descriptions without modifying translation data.

## Alignment safety

Generated DGT alignments publish only high-confidence lexical links. Deployment also applies reviewed alignment overrides and runs a corpus-wide critical lexical-sanity gate that checks for uniquely plausible missing or wrong lexical links. Ambiguous helper words or uncertain mappings are deliberately left unlinked rather than guessed. John 4–10 was generated and audited as a 366-verse calibration batch. John 11–21 was then generated as a 400-verse completion batch at 86.6% high-confidence DGT token coverage, with 1,242 deliberately unlinked tokens and zero high-risk mappings. Source-variant exceptions are handled explicitly rather than by silent positional fallback.

Development planning is tracked in [ROADMAP.md](ROADMAP.md).
