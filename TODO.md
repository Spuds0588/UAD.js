# TODO — uad.js v1.0.0

Live plan. Mark an item done in the same commit that finishes it.
The v1 roadmap is complete. Phase 14 adds post-v1 search content. Open items
are under "Pending items".

## Phase 0 — Repository and test harness

- [x] 2026-12-11 — `package.json` (ESM, `fast-xml-parser` dependency, Vite dev/build).
- [x] 2026-12-11 — Node native test runner wired to five suites.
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
- [x] 2026-12-11 — Home page leads with install snippets, an AI agent prompt and
  the agent guide (`docs/ai-agents.md`, `llms.txt`). Author block moved to the footer.
- [x] 2026-12-11 — Home page: file-drop demo with progress, log and download;
  technical detail moved to `docs/index.html`; SEO/AEO metadata and schema.
- [x] 2026-12-11 — Documentation audit: 1004D added to the README form lists,
  internal plan and private file names removed, dependency wording made accurate.

## Phase 5 — Field expansion and anonymized testbed (post-v1)

Scope locked on 2026-12-11: synthetic files only, primary comparable grid
columns, version 0.2.0. The 2.6 form adapters (1073 / 1025 / 1004C) belong to
Phase 6.

### 5.0 Scope lock

- [x] 2026-12-11 — Scope recorded here; 2.6 form adapters moved to Phase 6.

### 5.1 Model expansion

- [x] 2026-12-11 — `subject.propertyType`, `subject.unitCount`.
- [x] 2026-12-11 — `subject.condo` (project name, HOA dues and period, units in
  project, phase) and `subject.manufactured` (HUD tag, serial, title, foundation).
- [x] 2026-12-11 — `subject.rentSchedule[]` for 2-4 unit properties.
- [x] 2026-12-11 — `neighborhood.marketTrend` (months, median sale price, days
  on market, supply).
- [x] 2026-12-11 — `createComparable()` with the primary grid columns: sale
  type, data source, verification source, bedrooms, bathrooms, year built, lot
  size, garage, finished basement, view, location.
- [x] 2026-12-11 — Version 0.2.0.

### 5.2 3.6 parse/compose expansion

- [x] 2026-12-11 — Map the new fields from the URAR; composer writes them back.
- [x] 2026-12-11 — Expanded synthetic fixture `uad36-urar-expanded.xml` and a
  round-trip test that asserts every value survives.
- [x] 2026-12-11 — 2.6 composer spills the new fields as one group until 5.3
  maps the ones the 1004 grid can hold.
- [x] 2026-12-11 — Open items moved to "Pending items" below.

### 5.3 2.6 Form 1004 mapping expansion

- [x] 2026-12-11 — Map property type, project/condo data, and the primary grid
  columns (sale type, bedrooms, bathrooms, year built, lot size, garage,
  finished basement, view, location) from the 1004.
- [x] 2026-12-11 — Composer writes them back; 2.6 -> model -> 2.6 round-trip
  test added.
- [x] 2026-12-11 — Spill group shrunk to what a 1004 cannot hold.
- [x] 2026-12-11 — Spilled only when the target form cannot hold the field:
  unit count and rent schedule (not 1025), manufactured data (not 1004C), market
  trend (not 1004MC), `MultiFamily` (not 1025), and comparable `dataSource` /
  `verificationSource` (relationship-based).

### 5.4 Anonymized real-world testbed

- [x] 2026-12-11 — `scripts/anonymize.mjs`; output stays in gitignored
  `fixtures/private/`.
- [x] 2026-12-11 — Workflow documented in `AGENTS.md` and `README.md`.
- [x] 2026-12-11 — Test runs the script on a synthetic file and re-parses the
  result.

### 5.5 Release and verification

- [x] 2026-12-11 — Full tests, build, README and `index.html` coverage tables
  updated.
- [x] 2026-12-11 — Commit, push, verify both conversions on the live page,
  clean tree.

## Phase 6 — Additional 2.6 forms

- [x] 2026-12-11 — 1073 condo adapter.
- [x] 2026-12-11 — 1025 multi-family adapter (unit count + rent schedule).
- [x] 2026-12-11 — 1004C manufactured home adapter.
- [x] 2026-12-11 — 1004MC market conditions addendum (market trend).
- [x] 2026-12-11 — Form registry, fixtures and round-trip tests; 38 tests green.

## Phase 7 — Closeout (v1.0.0)

- [x] 2026-12-11 — Roadmap reconciled: Phases 0–6 are done, and the project
  plan has no phase after 6.
- [x] 2026-12-11 — Version 1.0.0; README status, coverage table and home page
  updated; test count 38.
- [x] 2026-12-11 — Full tests and build clean; committed, pushed, Pages
  verified.

## Phase 8 — Namespace-prefixed 3.6 roots

- [x] 2026-12-11 — Strip namespace prefixes from element names in the codec, so
  a prefixed document parses into the same model as a default-namespace one.
- [x] 2026-12-11 — Detect a prefixed `MESSAGE` / `VALUATION_RESPONSE` root.
- [x] 2026-12-11 — Synthetic `uad36-urar-prefixed.xml` and a parity test;
  42 tests green.

## Phase 9 — 3.6 form detection from the document

- [x] 2026-12-11 — Infer condo from `PROJECT` and manufactured home from
  `MANUFACTURED_HOME` when `PROPERTY_DETAIL/PropertyType` is absent.
- [x] 2026-12-11 — Public `detectUadForm(data)`; `composeUad` uses it.
- [x] 2026-12-11 — Synthetic condo and manufactured-home fixtures; 44 tests
  green.

## Phase 10 — Comparable data sources from 3.6 relationships

- [x] 2026-12-11 — Read `DATA_SOURCES` and `DATA_SOURCE_IsDataSourceFor_PROPERTY`
  arcs; fill `comparable.dataSource` and `comparable.verificationSource`.
- [x] 2026-12-11 — Write the sources and arcs back on 3.6 compose.
- [x] 2026-12-11 — Synthetic `uad36-comparable-sources.xml` and a round-trip
  test; 45 tests green.

## Phase 11 — Carry 3.6 relationship arcs

- [x] 2026-12-11 — Parse non-data-source `RELATIONSHIPS/RELATIONSHIP` arcs into
  `data.relationships` and write them back on 3.6 compose.
- [x] 2026-12-11 — Synthetic `uad36-relationships.xml` and a round-trip test;
  46 tests green.

## Phase 12 — UAD 2.6 Form 1004D update and completion reports

- [x] 2026-12-11 — Add the 1004D form (`FNM1004D` / `FNM442`) to the 2.6 registry.
- [x] 2026-12-11 — Parse `APPRAISAL_UPDATE` into `AppraisalUpdate` or
  `CompletionReport`, and map `REPAIRS/REPAIR_ITEM` entries to defects.
- [x] 2026-12-11 — Compose the 1004D update/completion block, defects and skipped
  approach sections; map the narrative to and from 3.6 update/completion blocks.
- [x] 2026-12-11 — Synthetic 2.6 update and completion fixtures; 51 tests green.

## Phase 13 — Older MISMO 3.0–3.5 appraisal XML

- [x] 2026-12-11 — Detect MISMO 3.0–3.5 `MESSAGE` files that contain a
  `VALUATION_RESPONSE`, and keep other 3.x messages unsupported.
- [x] 2026-12-11 — Parse the older flat `VALUATION_RESPONSE` layout through the
  3.6 adapter, with path fallbacks for 3.x names (singular `IMPROVEMENT`,
  property-level GLA and year, `BathroomNumber`, structure ratings, lot area,
  reconciliation summaries and direct approach fields).
- [x] 2026-12-11 — Upgrade to UAD 3.6 and convert to UAD 2.6, restoring 3.x
  unmapped fields on 3.6 output and spilling them on 2.6 output.
- [x] 2026-12-11 — Synthetic 3.3, 3.4 and 3.5 fixtures. They cover a small
  income property (Form 1025), a single family home (Form 1004) and a
  manufactured home (Form 1004C); eight tests; 60 tests green.

## Phase 14 — Search content and guides

- [x] 2026-12-11 — Home page search copy: job-led H1 and title, problem
  cards, visible FAQ with matching structured data, and a
  `SoftwareSourceCode` entry.
- [x] 2026-12-11 — Guide hub and three articles: open a UAD XML file, UAD XML
  to JSON, and UAD 2.6 to 3.6. Each page links back to the home page, demo,
  docs and install steps.
- [x] 2026-12-11 — Sitemap, README, `llms.txt`, the agent guide and npm
  keywords updated for the guides.
- [x] 2026-12-12 — Simpler theme with a rust accent. The file converter moved
  to its own page at `convert/` for search and answer engines. The install code
  uses tabs (npm, script tag, ES module, Web Worker). The guides and guide hub
  lost the sales copy and the call-to-action blocks.

## Phase 15 — Point readers to UAD Viewer

- [x] 2026-12-14 — Home page: the main button stays "Add to your project". The "Start here"
  list is removed, and the open-a-file FAQ is the one place that names the extension.
- [x] 2026-12-14 — The guides are unlisted: they stay live, in `sitemap.xml` and `llms.txt`,
  but the site navigation and footers do not link them. `README.md` lists them.
- [x] 2026-12-14 — Home page: a "How it works" section shows three steps as boxes with
  icons and arrows, with a note that every step runs on the reader's computer. The FAQ and
  its data match.
- [x] 2026-12-14 — Search and answer footprint: favicon, Apple touch icon, 1200×630 share
  card with `og:image` and `twitter:image`, `HowTo` data for the flow, a `Person` node with
  `sameAs`, a "Who builds this" section on the home page, guide bylines, a refreshed sitemap
  date and footer links to the guides.
- [x] 2026-12-14 — Converter page, guide hub, all three guides and the docs page mention
  UAD Viewer where a reader may only want to read or edit a file.
- [x] 2026-12-14 — `README.md`, `AGENTS.md` and `docs/ai-agents.md` record the extension
  as the sister product that bundles `dist/uad.iife.js`.

## Pending items (not done)

These are known and tracked. They do not block v1.0.0.

- [ ] Confirm the best-effort 2.6 paths with a vendor file:
  `PROPERTY_DETAIL/PropertyType`, `PropertyUnitCount`, the PROJECT HOA fields,
  `MANUFACTURED_HOME`, `RENT_SCHEDULE_UNIT`, `MARKET_CONDITIONS`, and comparable
  garage/basement/location.
- [ ] UAD 2.6 comparable rows are treated as fully mapped; unlisted grid columns
  are not carried into the model (reported in `report.notes`).
- [ ] 2.6 sale dates are `MM/YY`; the model keeps `YYYY-MM` and the day is lost.
- [ ] Zoning compliance attribute name in 2.6 (`_ZoningComplianceType`) is a
  best-effort match to the Appendix B data point; verify with a vendor file.
- [ ] 2.6 `_RECONCILIATION@_ConditionsComment` has no v1 model field. It is kept
  as an unmapped field, so it round-trips to 2.6 and spills to a 3.6 commentary.
- [ ] A 2.6 → 3.6 conversion cannot embed the document in the 3.6 output (UAD
  3.6 delivers documents as separate files). The payload stays in
  `attachments[]` and `report.notes` records it.
