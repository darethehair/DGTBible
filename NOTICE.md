# Source Attributions

## SBL Greek New Testament (SBLGNT)

DGTBible includes Greek New Testament text from the **SBL Greek New Testament (SBLGNT)**.

SBLGNT © 2010 Society of Biblical Literature and Logos Bible Software.

Source: https://github.com/Faithlife/SBLGNT

Pinned SBLGNT revision used for the John 3 source snapshot:
`Faithlife/SBLGNT@d7f35adca9ec410e1d1499c63b4dd989d76c8d4d`

Licensed under the Creative Commons Attribution 4.0 International License (CC BY 4.0):
https://creativecommons.org/licenses/by/4.0/

DGTBible removes SBLGNT apparatus sigla from the displayed running Greek text for readability; the underlying wording is sourced from SBLGNT.

## STEPBible TAGNT

DGTBible uses word-level data derived from the **STEPBible Translators Amalgamated Greek New Testament (TAGNT)** as an authoring aid for alignment, transliteration, lexical identity, morphology, Strong's identifiers, and context-sensitive glosses.

Data created by **STEP Bible / STEPBible.org**, based on work at Tyndale House, Cambridge.

Primary source: https://github.com/STEPBible/STEPBible-Data

License: Creative Commons Attribution 4.0 International (CC BY 4.0).

Pinned upstream revision used for the John 1–2 authoring snapshot:
`STEPBible/STEPBible-Data@5de0a47f35f0fc13dfe1430d104e5db8a4285f9c`

For manageable per-verse extraction, DGTBible used the CC BY 4.0 parsed mirror:
https://github.com/GabeBrPierce/bible-interlinear

Pinned mirror revision:
`GabeBrPierce/bible-interlinear@2076684f9200eb1b119aa7effbf58f9ec571c0ca`

The preserved John 1–2 source snapshot is stored under `data/sources/`. DGTBible does not fetch STEPBible at runtime.

The displayed Greek remains SBLGNT. Where TAGNT's NA-based main line differs from SBLGNT, DGTBible aligns the auxiliary word data to the SBLGNT wording rather than replacing the displayed text.

## ZIP packages

Personal narrator import and export use [zip.js 2.8.11](https://github.com/gildas-lormeau/zip.js), distributed under its [BSD license](vendor/zip-LICENSE.txt).

## Grammar visualization inspiration

The optional combined verb overlay was inspired by Biblearc EQUIP's [A Method to Mark the Greek Text](https://s3.amazonaws.com/cdn.gospelpaths.com/tenants/5/1668631913297-AMETHODTOMARKTHEGREEKTEXT.pdf). DGTBible uses independently authored software, explanations, and colour palettes with its existing TAGNT morphology data. The reference document and its graphics are not distributed as part of DGTBible.

## Optional Codex Sinaiticus manuscript viewer

Physical-line index derived from *A Transcription of the Codex Sinaiticus*, v1.95 (30 August 2024), Codex Sinaiticus Project / ITSEE, University of Birmingham. Pinned XML: https://github.com/itsee-birmingham/codex-sinaiticus/blob/af1633b5102cbe6200e79053cc618ac447e1bb16/sinaiticus_full_v195.xml . The source permits noncommercial reuse with attribution and ShareAlike; the generated manuscript-engine/data/ index is CC BY-NC-SA 3.0, https://creativecommons.org/licenses/by-nc-sa/3.0/ . The index contains physical line locations, not the transcription's text.

Photographs: Codex Sinaiticus Project via Theosis Library (https://theosislibrary.com/sources/), CC BY-NC-SA 3.0 for academic/noncommercial study as identified by that provider. Photographs are not bundled. Crop geometry is approximate and may include adjacent words; it does not modify SBLGNT or DGT. See manuscript-engine/README.md for details. The independently authored engine and Bible app retain their existing software licensing.

## STEPBible TBESG Greek dictionary

The optional word information displays a derived, plain-text extract from the **Translators Brief lexicon of Extended Strongs for Greek (TBESG)**, created by [STEP Bible](https://www.stepbible.org/) based on work at Tyndale House, Cambridge (primarily edited Abbott-Smith). [Source repository](https://github.com/STEPBible/STEPBible-Data), pinned revision `5de0a47f35f0fc13dfe1430d104e5db8a4285f9c`, Git blob `d61029c1f7aaaa629d272aa4bc2ba14678ede0de`. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). `scripts/build-nt-lexicon.py` selects verified NT lexical IDs, retains separate dictionary senses, converts markup to plain text, and creates `nt-lexicon.json` at build time. No original dictionary file is mirrored and no definitions are rewritten. The contextual TAGNT gloss is distinct from the dictionary's range of senses. Bible Hub links are optional external references, not bundled content or an endorsement.
