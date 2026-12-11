# TODO — uad.js v1.0 (Phase 1 product)

Live plan. Mark an item done in the same commit that finishes it.
Scope: the v1.0 MVP from the master dev doc (dev task list Phases 0–4).
Phase 5 and 6 are explicitly post-v1.

## Phase 0 — Repository and test harness

- [x] 2026-12-11 — `package.json` (ESM, `fast-xml-parser` dependency, Vite dev/build).
- [x] 2026-12-11 — Node native test runner wired to four suites.
- [x] 2026-12-11 — `.gitignore` (`node_modules/`, `fixtures/private/`, logs).
- [x] 2026-12-11 — Synthetic fixtures for UAD 3.6 URAR and UAD 2.6 Form 1004.
- [x] 2026-12-11 — `AGENTS.md`, `TODO.md`, `HISTORY.md`.

## Phase 1 — Core spine (model, codec, telemetry)

- [x] 2026-12-11 — `src/model/uad36.js` canonical record + deep defaults.
- [x] 2026-12-11 — `src/model/report.js` TranslationReport and message format.
- [x] 2026-12-11 — `src/xml/codec.js` parser/builder on a normalized node tree.
- [x] 2026-12-11 — Base64 pre-strip / rehydrate guardrail.
- [x] 2026-12-11 — `src/utils/logger.js`, `src/utils/path.js`, `src/utils/spillover.js`.

## Phase 2 — UAD 3.6 parser and composer

- [x] 2026-12-11 — Subject property, site, neighborhood, improvements (incl. ADU), defects.
- [x] 2026-12-11 — Parties (lender, AMC, appraiser, borrower), contract.
- [x] 2026-12-11 — Sales comparison grid and reconciliation.
- [x] 2026-12-11 — Commentaries to addenda, unmapped-field capture with rebuildable paths.
- [x] 2026-12-11 — Composer that restores unmapped fields at their original paths.
- [x] 2026-12-11 — 3.6 -> 3.6 round trip covered by tests.

## Phase 3 — UAD 2.6 Form 1004 parser and composer

- [x] 2026-12-11 — Attribute-based mapping tables (`mapping.js`) and enum bridges.
- [x] 2026-12-11 — Parser for subject, parties, contract, grid, reconciliation, addendum.
- [x] 2026-12-11 — Composer with addendum spillover for ADU, extra structures, defects, commentary.
- [x] 2026-12-11 — Spillover telemetry and `spilloverToAddendum: false` drop reporting.
- [x] 2026-12-11 — Embedded documents (`REPORT/EMBEDDED_FILE`) rehydrated for attachments.

## Phase 4 — Worker compatibility and stress testing

- [x] 2026-12-11 — `parseUad`, `composeUad`, `convertUad`, `detectUadFormat`.
- [x] 2026-12-11 — `test/worker-compat.test.js` static guard + API smoke test.
- [x] 2026-12-11 — `test/stress.test.js`: 120-comparable 3.6 file with a
  1.2 MB Base64 payload, and a 100-comparable 2.6 file, under a 5 s budget.
- [x] 2026-12-11 — 28 tests green, Vite library build (es / umd / iife).

## Phase 4b — Docs and GitHub Pages site

- [x] 2026-12-11 — README rewritten for the v1.0 public surface.
- [x] 2026-12-11 — `index.html` landing page with live parse/convert demo.
- [x] 2026-12-11 — `robots.txt`, `sitemap.xml`, canonical + Open Graph tags.
- [x] 2026-12-11 — Verified the Pages build serves the page and `dist/uad.iife.js`,
  and that the live page converts 3.6 -> 2.6 with addendum spillover.

## Phase 5 — Field expansion (post-v1)

- [ ] Multi-unit forms (1025 / 2-4 unit URAR), condo (1073), manufactured home (1004C).
- [ ] Full 3.6 neighborhood/market trend paths verified against more vendor files.
- [ ] Observable-characteristics grid columns beyond the v1 slice.
- [ ] Anonymized real-world testbed workflow (`fixtures/private/`).

## Phase 6 — Additional 2.6 forms (post-v1)

- [ ] 1073 condo, 1025 multi-family, 1004C manufactured home adapters.
- [ ] Form 1004MC market conditions addendum.

## Known gaps (tracked, not hidden)

- UAD 2.6 comparable rows are treated as fully mapped; unlisted grid columns
  are not carried into the model (reported in `report.notes`).
- 2.6 sale dates are `MM/YY`; the model keeps `YYYY-MM` and the day is lost.
- Zoning compliance attribute name in 2.6 (`_ZoningComplianceType`) is a
  best-effort match to the Appendix B data point; verify with a vendor file.
- 2.6 `_RECONCILIATION@_ConditionsComment` has no v1 model field. It is kept as
  an unmapped field, so it round-trips to 2.6 and spills to a 3.6 commentary.
- A 2.6 → 3.6 conversion cannot embed the document in the 3.6 output (UAD 3.6
  delivers documents as separate files). The payload stays in `attachments[]`
  and `report.notes` records it.
- The 3.6 composer writes `xlink:label` on comparable properties but emits no
  `RELATIONSHIPS` arcs, because the v1 model carries no relationship data.
