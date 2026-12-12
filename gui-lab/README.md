# DGTBible reader review · 12 December 2026

[Try the lab](https://darethehair.github.io/DGTBible/gui-lab/) · v0.1.2

## Appearance controls

Open **Aa** for Standard, Wide or Full width, System, White or Dark theme, font and size. Narrow screens use the available space. Original, transliteration, literal English and DGT choices are saved independently for NT, MT and LXX. Read keeps its own choices, including verse numbers. Parallel and Focus share a study selection. NT notes can be hidden. Select another text before turning off the last visible one.

## First visit

Inspected the published NT v0.157 (86fc84a) and OT v0.892 (1198693), including Chromium captures at 390, 800 and 1280 CSS pixels wide by 850 high. These are browser measurements, not physical device results. OT continues to change independently.

* At 390, NT document width reached 422. The verse selector ran off the right edge. The first verse heading barely reached the bottom after lookup, selectors, mode buttons, world, places, plan, audio, grammar and five expandable rows. At 1280 the opening Greek still sat in the bottom quarter. Give one passage button both typing and browsing in the final design.
* OT fit horizontally at 390. Its two groups of four layer switches filled the remaining space before Scripture. Offline setup status appeared beside the copy action. Put text choices in Study, move status to Downloads and surface a problem beside the action it affects.
* NT World, Places and a historical timeline enabled in Appearance offer related entry points with different scopes. Keep a global atlas and contextual passage links under clearly named Tools. Distinguish historical context from chronological reading order.
* Both apps have good foundations in local fonts, deep links and expandable panels. Repeating chapter navigation at both ends helps long chapters. Preserve that benefit. The costly repetition is at the top where multiple unrelated decisions precede reading.
* A returning reader should land at the passage. A first-time reader should find a book, read a paragraph and inspect one verse without configuring anything. Keep version details available under About and show actionable update failures.

## Three directions to compare

1. **Read** gives the chapter one continuous column. Select a verse to open actions. Best for long sessions. The cost is less obvious word study. Test whether readers discover verse selection unaided.
2. **Parallel** makes original and translation peers across the entire chapter. On narrow displays each verse stacks. Best for comparing adjacent verses. Test long chapters, keyboard travel through tokens, Hebrew direction and mixed scripts.
3. **Focus** keeps a single passage in view with previous and next verse controls. Best for close reading on a phone. It loses surrounding context. Test switching back to the paragraph and retaining position.

Recommendation for discussion is a shared reader with Read as the first visit, then the last choice. Keep independent releases and offline packages until both testaments can pass the same navigation and recovery tests. Share passage controls, typography, dialogs and playback presentation. Keep NT alignment and OT correspondence in separate adapters. A reference needs its source tradition, native verse IDs and range boundaries. Equal verse numbers alone cannot join MT and LXX.

## Inventory and acceptance checklist

Each row needs a production comparison before integration. The lab covers a subset. Source anchors include NT index.html, app.js, references.js, concordance.js, reading-dashboard.js, audio-player.js, offline-audio.js, narrator-packages.js, sw.js and OT pilot/demo/index.html, reader.mjs, corpus.mjs, lexicon.mjs, highlight.mjs and offline.js.

| Area | Existing behaviour to preserve and verify | Proposed home |
|---|---|---|
| Passage | Typed references, aliases, book/chapter/verse selectors, previous/next, grids, copy link, location restore, reload, browser history, invalid input, omitted verse numbers, multiple selections and cross-chapter ranges | One passage picker plus contextual share and navigation |
| Modes | Study, Chapter, Compact, continuous numbering, NT Chronological with eras and event headings, OT parallel or single tradition | Read and Study with remembered layout and reading order |
| Language | Original, transliteration, literal and direct English, independent OT layers, Hebrew RTL and Aramaic including Daniel 2:4, Swete Old Greek, differing numbering, gaps and many-to-many mappings | Study layer menu with separate source labels |
| Words | Hover, touch and keyboard links both ways, supplied English, phrase confidence, grammatical colours, legend, morphology and help | Selected word inspector with optional grammar overlay |
| Lookup | English/source word and phrase search, lemma and Strong’s lookup where supported, pick from verse, tradition filter, lexicon links, result paging and return | Search and word inspector. Preserve note links and variant sources. No standalone thematic cross-reference index confirmed in inspected readers. Track separately from reference parsing and concordance |
| Editorial | Translation notes, textual variants, source attribution and licences | Verse actions and About |
| Manuscripts | Sinaiticus, Leningrad and Alexandrinus, per-source toggles, verse and range crops, expanded pages, credits, missing scans and interrupted loads | Verse or selection actions. Load images only when opened |
| Geography and history | NT named places, all places, atlas, journey tracks, label density, terrain fallback, coordinates, historical timeline, event and writing dates | Tools and verse links. Check Acts 28:16, Revelation 1:11 and unrelated references |
| Plans | Canonical or chronological, length, start date, format, narrator, today, resume, per-verse progress, completion, reschedule, import/export and removal | Reading plan, with Today visible only when active |
| Listen | Recorded audio, experimental live Greek, choice and availability, play, stop, skip, previous/next, seek, speed, follow text, retry and hide. Missing audio must never complete a plan | Compact player on demand. Keep the passage visible |
| Storage | Scope and quota, download, pause/resume/cancel, refresh, audit/update, selective removal, personal ZIP import, replacement, export and deletion | Downloads and Voices with confirmation for destructive actions |
| PWA | Install, service worker scope, cache version, update status, offline restart, OT compressed book loading, interrupted downloads and stale data recovery | Status under Settings, with inline failures and retry |
| Appearance | System/light/dark, widths, script-specific local fonts and sizes, preview, reset and verse numbers | Aa with immediate preview |
| Accessibility | Verify labels, focus return, Escape, keyboard-only word selection, screen reader order, RTL, zoom, contrast, reduced motion and touch without hover | Shared native controls. Use text alongside ambiguous icons |

## Narration boundary

NT already persists dgt-audio-narrator, dgt-audio-rate and dgt-audio-scroll. Retain these and separate personal recordings from neural voice profiles. Let the streaming lab own synthesis, profile format and hardware checks. Store profile blobs locally by stable ID in IndexedDB, with export, rename and delete. Keep only small preferences and a compatibility result keyed by engine/model version and backend in settings. Reassess after material changes, allocation failure or explicit retry. A failed check should offer recorded playback and a short explanation. Keep logs and detailed checks in Diagnostics. Test missing profiles, unavailable storage, low memory and switching offline. No profile upload or model startup on opening Scripture.

## Lab scope and verification

All NT books plus Genesis, Psalms and Daniel using the current published OT corpus on demand. Choose a native MT or LXX chapter. Read uses NT editorial paragraph starts and visual groups of five OT verses for this experiment. Parallel compares source with English within a tradition. Focus and Parallel use direct NT token IDs only. Tools links out to existing readers and NT resources. Opening those readers can update their own last location. The lab uses its own settings key, registers no worker and requires network access for uncached assets. It has no independent audio engine, complete search, full alignment semantics or offline guarantee.

Run smoke.py with Python Playwright and a served lab URL. CHROMIUM optionally selects an installed executable. Check the chosen book, verse range, all three layouts, keyboard and touch selection, direct alignment and dark mode after reload. Also compare Genesis 1 in both traditions, Psalm 8 and Daniel 2:4. Test with a previously installed NT worker and with clean storage.

Before any production switch, record pass/fail for every row on Linux Firefox and Chromium, Pixel 9a and the older Samsung tablet in both orientations. Include 200% zoom, TalkBack, long chapters, cold and warm loads, offline restart, memory use and model failure. Compare against production on the same device. Require unchanged protected bytes, existing repository gates, completed Pages deployment, public version check and explicit owner approval for replacement.
