# Geographical association review queue

Run the pinned geography importer, then
`python scripts/audit-nt-geography-associations.py`.
The report uses source name variants and whole-token matches against DGT and
literal alignment layers. It identifies linked Greek token indices when they
exist, without changing or certifying any translation record. Missing exact
matches, multiple possible occurrences, source alternate roots, and alternate
versifications are prioritized for manual review. Exact matches can still
be false positives (e.g. a name that also describes a person), and an unmatched
name is not necessarily a wrong location. No automated match is accepted
as a verified occurrence. Generated review JSON is a private-to-project
working artifact, not a reader UI dependency.

This work is isolated on geography/association-audit while v0.132 deployment
verification runs. Merge only after checking the report and tests.
