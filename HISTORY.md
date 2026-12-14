# HISTORY — uad.js build log

Newest first. Every entry records what changed, what was learned, and what was
verified. Dates are ISO.

## 2026-12-14 — Share card, icons and an author credit

A search and answer footprint check found the pages were technically sound but had no image,
no favicon, a stale sitemap date and no creator entity. This pass fixes those and makes Corey
Burns, the author, easy to find and follow.

- Every page has `favicon.svg`, `apple-touch-icon.png`, a 1200×630 share card `og-card.png`,
  `og:image` with its size and alt text, and `twitter:card=summary_large_image`. A pasted
  link now shows a card, not a bare box.
- `sitemap.xml` `lastmod` moved to 2026-12-14. The docs description is now about 145
  characters so it does not cut in results.
- The home page has a `HowTo` block that matches the three flow steps, and a `Person` node
  with `sameAs` for LinkedIn, GitHub and Linktree. The author object on every other page
  carries the same list.
- A "Who builds this" section on the home page names Corey Burns and links to LinkedIn,
  GitHub and the issue tracker. The guides carry a byline above the fold. The home footer no
  longer repeats the credit, because the section sits right above it.
- The footer links to the guides from the home, converter and docs pages. The guides stay
  out of the navigation, but each one now has an internal link.
- Verified: the link checker passes, every JSON-LD block parses, and the icons and share card
  render at their exact sizes.

## 2026-12-14 — Point readers to UAD Viewer

UAD Viewer shipped: a free Chrome extension under `Spuds0588/uad-viewer` that opens, reads
and lightly edits UAD 2.6 and UAD 3.6 files, and saves back to either format. It bundles
`dist/uad.iife.js` and writes the XML with this library.

The site stays about the library. The extension is mentioned where a reader may want it,
and it never takes the main call to action.

- The home page keeps "Add to your project" as the main button. The "Start here" list is
  gone, so the page goes hero, how it works, install, agent prompt, FAQ. The "How do I open a
  UAD XML file?" answer is the one place that names the extension.
- A "How it works" section shows three steps in a row:   parse the report XML, convert to UAD
  3.6 JSON, edit and compose the file. Each step has an icon and a numbered label, and an arrow
  joins one box to the next. The arrows turn to point down on a narrow screen. A note under
  the boxes says that every step runs on the reader's computer, with no server, account or
  upload. The FAQ and its data gained a matching question about where the data goes.
- The converter keeps its own page and its search value, with one line at the top that the
  extension is the way to read or edit the report.
- The guides are for search and answer engines only. They stay live, in `sitemap.xml` and
  in `llms.txt`, but no site navigation links them. The README lists them for maintainers.
- The open-a-UAD-file guide names UAD Viewer as the way to read a report. The guide hub and
  the other two guides mention it once.
- `README.md`, `AGENTS.md` and `docs/ai-agents.md` name the extension as the sister product
  and say not to rebuild it. `TODO.md` records the phase.

Verified locally: every page and JSON-LD block parses, every local link and anchor resolves,
and both samples still convert on the converter page.

## 2026-12-12 — Simpler theme, converter page, tabbed code

The site was too plain and the guide pages were selling too hard. The theme now
has a rust accent (`#b04a24`) on the warm paper background, flatter panels and
fewer borders. The homepage is shorter: a hero, a plain list of starting points,
the install code, the agent prompt and the FAQ.

- `convert/` is a new page for the file converter. It has its own title,
description, `WebApplication` and `FAQPage` data, so it can rank for converter
search terms. The homepage links to it and no longer loads the bundle.
- The install code on the homepage is one panel with tabs: npm, script tag, ES
module and Web Worker. A copy button copies the visible snippet.
- The guide hub is a plain list of three guides. The guide pages lost their
call-to-action blocks and guide cards, and now close with a short list of
links back to the homepage, the converter and the docs.
- `sitemap.xml`, `llms.txt`, `README.md` and `TODO.md` list the new page.

Verified locally: every page and JSON-LD block renders, the tabs switch panels,
and both samples still convert in the browser.

## 2026-12-11 — Guides and search content

Added a guide hub and three problem-and-solution articles. The research found
the same questions in appraiser forums, Reddit, vendor help pages and GSE
documents: how to open a UAD XML file, where the embedded PDF is, how to get
the data into code, and why 2.6 comps and fields do not map cleanly to 3.6.

- `guides/open-uad-xml/` explains the file, the browser demo and a small
  `parseUad` example. It separates the 2.6 embedded PDF from the 3.6 ZIP.
- `guides/uad-xml-to-json/` explains why a generic XML parser is not enough,
  then shows the Node.js and browser calls and the JSON shape.
- `guides/convert-uad-2-6-to-3-6/` shows the field changes, the conversion
  code and the report that lists dropped, spilled and missing fields.

The home page now leads with "Parse and convert UAD appraisal XML in
JavaScript", has a job-led title and description, three problem cards, a
visible FAQ with matching `FAQPage` data, and a `SoftwareSourceCode` entry.
The docs page, README, `llms.txt`, agent guide, npm keywords and sitemap link
the guides.

Verified locally: `npm test` 60 pass, `npm run build` clean, every local link
resolves, and every JSON-LD block parses.

## 2026-12-11 — Synthetic 3.3 and 3.5 appraisal packets

Added two committed synthetic older files so the 3.x support is tested on more
than one layout and more than one property type:

- `uad33-1025-basic.xml` is a MISMO 3.3 three-unit small income property with
  three rents and a roof repair. It uses the 3.3 layout: the opinion of value
  and the report effective date are in different blocks from 3.4, and the
  property units sit directly under `PROPERTY`.
- `uad35-1004c-basic.xml` is a MISMO 3.5 manufactured home. The HUD tag,
  serial number, title number and foundation are under `PROPERTY`, the lot is
  0.25 acres, and a `VALUATION_ANALYSES` block sits inside `VALUATION_REPORT`.

With the existing 3.4 fixture, the three files cover the real older appraisal
layouts and all three non-URAR 2.6 forms: 3.3 to Form 1025, 3.4 to Form 1004,
and 3.5 to Form 1004C. Each file also upgrades to UAD 3.6 and parses back.

The 3.5 file found one defect. The parser made a rent-schedule row from the
unit label alone, so a manufactured home with one unit called "Main" gained a
rent row with no rent. That row then spilled to the 1004C addendum. The parser
now adds a rent row only when a monthly rent or a lease term exists.

Verified: `npm test` 60 pass, 0 fail. `npm run build` clean. The local 3.x
testbed is unchanged and still passes.

## 2026-12-11 — Local MISMO 3.x testbed

Built a gitignored 3.x set under `fixtures/private/mismo3`. It holds 3.3 and 3.5
appraisal files built from the official schemas, and four public 3.4 loan
applications. A local runner checks parse, upgrade to 3.6, conversion to 2.6,
and the refusal of the loan applications.

The testbed found three gaps. The parser now prefers `VALUATION_RESPONSE` as the
base for older files, because 3.4 and 3.5 also have `VALUATION_ANALYSES` under
`VALUATION_REPORT`. It reads the 3.3 reconciliation value from
`VALUATION_RECONCILIATION_DETAIL` and the 3.3 effective date from
`VALUATION_REPORT_DETAIL`. It also records that the 3.0–3.2 schemas have no
`VALUATION_RESPONSE`, so the valid appraisal range starts at 3.3.

Local runner: 39 pass, 0 fail. Public tests: 58 pass, 0 fail.

## 2026-12-11 — Older MISMO 3.0–3.5 appraisal XML

Added MISMO 3.0–3.5 appraisal responses as an input format. The detector reads
`MISMOReferenceModelIdentifier` and accepts a `MESSAGE` that contains a
`VALUATION_RESPONSE` as its exact minor version (`3.0` through `3.5`). A 3.4
loan-application message, which has no valuation response, stays unsupported.

There is no second parser. Older 3.x files go through the 3.6 adapter, which
now starts from `VALUATION_RESPONSE` when the 3.6 `VALUATION_ANALYSIS` wrapper
is absent. Path fallbacks cover the names that moved: singular `IMPROVEMENT`
under `PROPERTY`, property-level `PROPERTY_DETAIL` year and GLA,
`PROPERTY_UNIT_DETAIL/BathroomNumber` (`2.1` becomes two full and one half),
`STRUCTURE_ANALYSIS_DETAIL` condition and quality, `LotSizeAreaNumber` with
`UnitOfMeasureType`, `VALUATION_RECONCILIATION_SUMMARIES`, direct approach
fields, `REPAIR_ITEM`, and property-level manufactured-home fields.

The composer restores unmapped fields from any 3.x format at their recorded
path, so a 3.4-only leaf survives the upgrade to 3.6. On a 2.6 target the same
fields spill to the addendum. The report keeps the real source format (`3.4`)
and adds a note that the file was parsed with the 3.6 adapter.

Verified with a synthetic 3.4 URAR fixture built from the public 3.4 schema:
detect, parse, 3.4 → 3.6, and 3.4 → 2.6, plus 3.0 and 3.5 detection. `npm test`
is 56 pass, 0 fail, and `npm run build` is clean. No real 3.x appraisal sample
was available, so the fixture is the only 3.x appraisal file exercised.

## 2026-12-11 — Documentation audit for external readers

Checked `README.md`, `AGENTS.md`, `TODO.md`, `HISTORY.md`, `llms.txt` and the
`docs/` files for stale text and internal-only detail.

- The README form lists now name Form 1004D in the parse return, the compose
  option and `detectUadForm`.
- `AGENTS.md` now gives general workspace hygiene rules, and its docs list
  includes the public docs page.
- `TODO.md` and `HISTORY.md` no longer refer to private planning notes. The build
  log still records the same decisions.
- `docs/real-corpus.md` and `docs/legacy-forminfo.md` no longer list private
  local file names. They describe the private set in general terms.
- The install text now says the bundled build needs no other packages. It does
  not claim the npm package has zero declared dependencies.
- `llms.txt` says public functions, not public API.
- Three code comments cited the planning doc by name. They now cite the
  documented contract.

## 2026-12-11 — File-drop demo, docs page and answer-engine metadata

Rebuilt the home page around two actions. The hero keeps the install button and
adds "Read the docs". The three stat cards, the three-step cards, the feature
cards, the API block, the coverage table and the FAQ moved off the home page
into a new `docs/index.html` page served at `/docs/`, which shares `site.css`
with the home page. The API section is now named "Public functions". The footer
lost the author bio sentence; the name and links stay.

The demo is now a drop area. A visitor drops a UAD 2.6 or 3.6 file, the drop
area becomes a progress bar with real stages (read, detect, parse, compose), and
a download button appears for the other format. A log panel on the right shows
the detected format, form type, structure and comparable counts, attachments,
the parse and compose messages, spillover and missing counts, and the output
file name. Two sample buttons feed the same path. Files stay in the browser and
are limited to 25 MB.

SEO and AEO: new titles and descriptions, canonical links, Open Graph and
Twitter tags, `SoftwareApplication` and `WebSite` schema on the home page, and
`TechArticle`, `FAQPage` and `BreadcrumbList` schema on the docs page. The FAQ
markup matches the visible answers. `sitemap.xml` lists both pages and the home
page links `llms.txt` as an alternate.

The first live check found a bug: the progress stages waited on
`requestAnimationFrame`, so the conversion stopped at 4% when the browser tab
was not drawn. The stages now wait on a timer, so a conversion finishes even
when the user switches tabs. Verified after the fix on the deployed page with a
dropped 3.6 file: the log reached `[done]` and the download held a UAD 2.6
`VALUATION_RESPONSE`.

## 2026-12-11 — Home page install focus and agent guide

Reworked the home page. The hero now leads with "Add it to your project" and
points at a new install section with copy-paste snippets for npm and a bundler,
a plain script tag, a browser ES module and a Web Worker. The old "Try it in
your browser" button is now a secondary "Open the demo" link, and the hero copy
is shorter. The author block moved from its own section into the footer.

Added a "Let an AI coding agent add it for you" section with a copy-paste
prompt. The prompt sends the agent to `docs/ai-agents.md`, the install steps and
the issue tracker. The new guide gives an agent the API, integration rules,
test guidance and issue-reporting rules, and asks it to remove or replace PII
before it posts a synthetic reproduction. `llms.txt` points LLM tools at the
guide, and the README links to both.

Verified after the push: `npm test` 51/51, `npm run build` clean, and the
GitHub Pages build is live with the install section, the agent section and the
`llms.txt` file. The rendered page showed the copy prompt and the footer author
block. The copy button wrote the prompt to the clipboard.

## 2026-12-11 — UAD 2.6 Form 1004D update and completion reports

Added UAD 2.6 Form 1004D (`FNM1004D` / `FNM442`) update and completion support.
The parser reads `APPRAISAL_UPDATE` into `AppraisalUpdate` or `CompletionReport`
and maps `VALUATION/_RECONCILIATION/REPAIRS/REPAIR_ITEM` entries to the same
defects the 3.6 completion report uses. The composer writes the 1004D form, the
update/completion block and the repair items, and skips the sales comparison
grid and approach sections. A 3.6 update or completion report now composes to a
2.6 1004D, and a 2.6 1004D converts to a 3.6 update or completion report with
its narrative and defects.

The new synthetic fixtures are `uad26-1004d-update.xml` and
`uad26-1004d-completion.xml`. The public suite is 51/51, the synthetic suite is
200/200, a private local set is 36 pass / 4 unsupported / 0 fail, and the public
corpus is 19 pass / 1 unsupported / 0 fail.

The legacy a la mode `FORMINFO` recommendation did not change. The 1004D work
covers MISMO 2.6 Errata 1, not the proprietary `FORMINFO` format. See
`docs/legacy-forminfo.md`.

## 2026-12-11 — Real-file corpus from four public sources

Added a reproducible real-file corpus with a committed fetch script and
provenance. The corpus draws on the GSE Appendix D packages, the
247apps/UADMismoXML repository, the SFREP UAD 3.6 SF1 sample, and the MISMO
VA Form 26-1805 sample. `npm run corpus` fetches 20 files and runs them:
19 pass, 1 unsupported, 0 fail. A private local set with duplicate and legacy
files runs 40 files: 36 pass, 4 unsupported, 0 fail.

The new vendor files found these defects, now fixed:

- Comparable GLA, bedrooms, bathrooms, condition and quality were read only
  from `PROPERTY_UNITS` directly under the comparable. Vendor files nest them
  under `IMPROVEMENTS/IMPROVEMENT/PROPERTY_UNITS`. The parser now finds the
  first `PROPERTY_UNIT` at either path.
- Lot sizes in acres were treated as square feet. The parser now converts
  acres, hectares and square metres to square feet.
- Garage spaces were read only from `GarageCarportCount`. Vendor files use
  `CAR_STORAGES/CAR_STORAGE/CAR_STORAGE_DETAIL/ParkingSpacesCount`. The parser
  now sums garage and carport spaces and falls back to the old path.
- Finished basement area was read only from `UnitFinishedBelowGradeAreaMeasure`.
  Vendor files use `UnitStandardBelowGradeFinishedAreaMeasure`. The parser now
  reads either.
- Unit count and total rooms now fall back to `DwellingCount` and the `ROOMS`
  list when the direct counts are absent.
- 3.6 market inventories now fill `neighborhood.marketTrend` and are written
  back. The 2.6 1004MC output carries the summary fields.
- 3.6 update and completion reports were refused. The composer now writes
  `ValuationUpdate` and `ValuationCompletion` and skips the URAR-only approach
  and reconciliation sections. The update and completion blocks are preserved.
- Completion report defects in multiple `PROPERTY_DEFECT` blocks were split
  into multiple structures. They now go into one primary structure.

Regression guards for these paths are in `test/real-world-regressions.test.js`
and `test/forms.test.js`. The synthetic suite stays 200/200 and the public
suite passes 49/49.

The legacy a la mode `FORMINFO` files were researched. They are a proprietary
a la mode XML format, not MISMO or UAD, with no public schema. They stay out
of scope; see `docs/legacy-forminfo.md`.

## 2026-12-11 — Real-world testbed: GSE Appendix D and two fixes

Downloaded the current GSE Appendix D-1, D-2 and D-3 packages and added the
15 XML files to a private, gitignored testbed. That set now runs 38 real
files: 28 pass, 10 unsupported, 0 fail. The 200-document synthetic suite still
passes 200/200.

The real files found two defects, now fixed:

- Comparable data-source entries were overwritten by the unmapped restore.
  The composer now writes the derived DATA_SOURCE entries and arcs after the
  restore and appends new elements.
- A commentary with no text (ZoningCompliance) was dropped, so its position
  and ValueMarketabilityImpactType changed on round trip. The parser now
  keeps the empty commentary.

Verified: 46 public tests pass, build clean.

## 2026-12-11 — Local breadth suite: 200 documents

Ran a local, gitignored breadth suite of 200 generated documents. It covers
3.6 URAR, condo, manufactured, expanded, prefixed, relationship and
data-source variants; 2.6 Forms 1004, 1073, 1025, 1004C and 1004MC; and 40
malformed, unsupported or edge-case files. All 200 met the expected outcome:
198 parsed and round-tripped, and 2 update/completion reports were refused on
compose. The 23 real samples still give 16 pass, 7 unsupported, 0 fail. The
fuzz harness gives 22 mutations, 21 parsed, 1 clear error, 0 unclear; the
250-comparable 3.6 and 200-comparable 2.6 stress files convert in under
100 ms.

The suite found two defects, now fixed:

- A comparable with no sale type was written back as "Sale". It now stays
  empty.
- The XML codec now rejects a null byte and multiple root elements instead of
  silently taking the first root.

Verified: 46 public tests pass, build clean.

## 2026-12-11 — v1.0.0: roadmap closeout

Phases 0–6 are complete, and the project plan has no phase after 6. Version
1.0.0. The roadmap now lists the open items as explicit pending items: the
best-effort 2.6 field paths, the 3.6 data-source relationships, the 2.6
comparable grid gaps, and the 2.6 → 3.6 embedded-document limit.

Verified: 38 tests pass, build clean, Pages built for this commit, the live
page shows v1.0.0 and 38 tests, and the cache-busted bundle returns 200.

## 2026-12-11 — Phase 6: additional 2.6 forms

The 2.6 adapter now serves five forms through one registry: 1004, 1073, 1025,
1004C and 1004MC. The parser reads `AppraisalFormType` and picks the form; the
composer writes the matching form code and report title. Form-specific fields:

- 1025: unit count and rent schedule.
- 1004C: manufactured-home data.
- 1004MC: market trend.
- 1073: condo project data (already mapped in 5.3).

Insights:

- The forms share the VALUATION_RESPONSE structure, so one parse/compose path
  with a form registry is smaller and safer than four copies.
- The 1025 property type is `TwoToFourUnit`; the model calls it `MultiFamily`.
  The registry carries the per-form type map.
- The spill group is now form-aware: a 1025 keeps unit count and rent schedule,
  a 1004C keeps manufactured data, a 1004MC keeps market trend.

Tests: 38 pass (4 new form tests). Build clean. Verified live at `a5678f5`:
the page shows 38 tests, the 1004 demo still converts, and a 1025 parses,
composes with `FNM1025` and round-trips its rent schedule.

## 2026-12-11 — Phase 5.5: Phase 5 closed out

Phase 5 is complete: 3.6 and 2.6 field expansion, the anonymized testbed, and
the release checks. Verified: 34 tests pass, build clean, Pages built for
`23c3d35`, the live page shows 34 tests, and both live conversions keep the
address, the ADU spill and the value.

Next: Phase 6, the additional 2.6 form adapters (1073, 1025, 1004C, 1004MC).

## 2026-12-11 — Phase 5.4: anonymized testbed

`scripts/anonymize.mjs` reads a UAD XML file and writes a synthetic copy. It
replaces names, addresses, parcel IDs, license IDs and file IDs with
deterministic values. The default output is `fixtures/private/anonymized/`,
which is gitignored. A test runs the script on the synthetic 3.6 fixture and
re-parses the result, so the workflow cannot rot.

Insight: the script uses the library's own `parseXml`/`buildXml`, so it walks
the same node tree the adapters use. No second XML parser is needed.

Tests: 34 pass. Build clean.

## 2026-12-11 — Phase 5.3: the 1004 carries what it can hold

The 2.6 parser and composer now map the 0.2.0 fields a Form 1004 can hold:
property type, project/condo data, and the primary comparable grid columns
(sale type, bedrooms, bathrooms, year built, lot size, garage, finished
basement, view, location). A 2.6 -> model -> 2.6 round trip keeps them, and a
3.6 -> 2.6 -> 3.6 round trip keeps everything a 1004 can hold.

Insights:

- The 2.6 sale type is `COMPARISON_DETAIL@GSESaleType`, not an attribute of
  `COMPARABLE_SALE`. View and location have their own extension containers
  (`COMPARISON_VIEW_DETAIL`, `COMPARISON_LOCATION_DETAIL`).
- The 1004 is a one-unit form, so `subject.unitCount` has no field. 1004C holds
  the manufactured-home data and 1025/1007 hold the rent schedule; both stay in
  the spill group.
- Comparable data sources are relationship-based in 2.6 too, so `dataSource`
  and `verificationSource` stay unset.
- The spill group now contains only those fields. The 3.6 spill test asserts
  the smaller set instead of being deleted.
- The 5.2 3.6 paths were not contradicted by this work. The 2.6 sale type, view
  and location paths are confirmed from the UAD 2.6 specification; the other
  2.6 grid attributes are best-effort and named in TODO.md.

Tests: 33 pass (2 new: the 2.6 round trip and the 3.6 -> 2.6 -> 3.6 check).
Build clean.

## 2026-12-11 — Phase 5.2: the URAR carries the 0.2.0 fields

The 3.6 parser now reads property type, unit count, project/condo data,
manufactured-home data, the rent schedule, and the primary comparable grid
columns. The composer writes them back, so a 3.6 -> model -> 3.6 round trip
keeps them. A new fixture, `uad36-urar-expanded.xml`, exercises every field.

Insights:

- MISMO 3.6 keeps comparable data sources in `DATA_SOURCE` containers linked by
  xlink, not inside the comparable. The v1 model has no relationship data, so
  `dataSource` and `verificationSource` stay unset and are recorded as a gap.
- The URAR does not carry the 1004MC market-trend block, so
  `neighborhood.marketTrend` stays model-only until Phase 6.
- Several paths are best-effort (property type, unit count, HOA dues,
  manufactured detail, rent schedule, garage/basement/location). If a vendor
  file uses a different path, the value is still captured as an unmapped field
  and restored, so the failure mode is "not mapped", never "lost".
- The 2.6 composer now spills the new fields as one group, so a 3.6 -> 2.6
  conversion reports them instead of dropping them silently. 5.3 maps the ones
  the 1004 grid can hold.

Tests: 31 pass (2 new: the expanded round trip and the 2.6 spill of the new
fields). Build clean.

## 2026-12-11 — Phase 5 starts: scope lock and model expansion (0.2.0)

The project plan had only a heading for Phase 5. Scope agreed for the project:
synthetic files only, primary comparable grid columns, version 0.2.0. The 2.6
form adapters (1073 / 1025 / 1004C) move to Phase 6.

5.1 adds model fields only; no adapter reads them yet:

- `subject.propertyType`, `subject.unitCount`
- `subject.condo` (project name, HOA dues and period, units in project, phase)
- `subject.manufactured` (HUD tag, serial, title, foundation)
- `subject.rentSchedule[]` (unit, monthly rent, lease term)
- `neighborhood.marketTrend` (months, median sale price, days on market, supply)
- `createComparable()` with the primary grid columns: sale type, data source,
  verification source, bedrooms, bathrooms, year built, lot size, garage,
  finished basement, view, location.

Both parsers now build comparable rows with `createComparable()`, so every
parsed comparable carries the full shape. Tests: defaults, deep merge, the
comparable factory and the parsed shape cover the new fields. 29 tests pass;
build clean; the live page serves 0.2.0 and both conversions still work.

## 2026-12-11 — Phase 1 audit and close-out

Audited every Phase 1 deliverable against the project plan, the shipped code,
the tests, and the live site. Found and fixed:

1. **Silent attachment loss on 2.6 -> 3.6.** A 2.6 embedded PDF was parsed into
   `attachments[]`, but the 3.6 composer had no placeholder to rehydrate and the
   report said nothing. The composer now records a `report.notes` entry and
   keeps the payload in `attachments[]`. Covered by a test.
2. **`report.message` did not match the doc.** It now uses the documented
   `X dropped, Y combined/spilled to addendum, Z missing` form.
3. **`missing` used XML paths.** It now uses model paths
   (`subject.address.street`, `reconciliation.indicatedValue`), as the doc's
   example does, and both formats report the same two fields.
4. **Parse reports were incomplete.** `parseUad` now sets `report.formType` and
   a one-line parse summary, so "every operation returns a message" is true.
5. **`debug` did nothing.** Parsers log unmapped paths and composers log spill
   groups when `debug: true`.
6. **3.6 target ignored `formType`.** `composeUad(..., { target: '3.6' })` now
   always reports `URAR`; `formType` only selects the 2.6 form.
7. **Phase 4 "Stress Testing" was missing.** Added `test/stress.test.js`:
   120-comparable 3.6 file with a 1.2 MB Base64 payload, and a 100-comparable
   2.6 file, each parsed/converted under a 5 s budget with the payload kept out
   of the model JSON.
8. **Dead code removed.** `appendToAddendum` was exported but never used.

Verified: `npm test` 28 tests, 28 pass, 0 fail; `npm run build` clean (102.50 kB
es / 80.23 kB umd / 80.05 kB iife). Live page
https://spuds0588.github.io/UAD.js/ (Pages status `built`, commit `3329aff`):
3.6 -> 2.6 gives `Converted UAD 3.6 -> UAD 2.6 (1004): 0 dropped, 1
combined/spilled to addendum, 0 missing.` with the address, the ADU spill, GLA
and value in the output; 2.6 -> 3.6 gives `Converted UAD 2.6 -> UAD 3.6 (URAR):
0 dropped, 0 combined/spilled to addendum, 0 missing.` with the address, GLA and
value in the output.

Known limitation recorded, not fixed: the 3.6 composer writes `xlink:label` on
comparable properties but emits no `RELATIONSHIPS` arcs, because the v1 model
carries no relationship data to link.

## 2026-12-11 — v0.1.0: Phase 1 product (v1.0 MVP slice)

### Built

- Repository scaffolding: ESM package, Vite library build (es / umd / iife),
  Node native test runner, gitignore, synthetic fixtures.
- Core spine: canonical `Uad36Record`, `TranslationReport`, normalized XML
  node tree codec, Base64 guardrail, scoped logger, path and spillover helpers.
- UAD 3.6 URAR parser and composer.
- UAD 2.6 Form 1004 parser and composer with addendum spillover.
- Public API: `parseUad`, `composeUad`, `convertUad`, `detectUadFormat`.
- GitHub Pages landing page with a live parse/convert demo.
- Docs: `AGENTS.md`, `TODO.md`, this log, rewritten `README.md`.

### Verified

- `npm test`: 23 tests, 23 pass, 0 fail.
- `npm run build`: `dist/uad.js` 101.54 kB (25.74 kB gzip),
  `dist/uad.umd.cjs` 79.34 kB, `dist/uad.iife.js` 79.16 kB.
- **Production (GitHub Pages):** `https://spuds0588.github.io/UAD.js/` returns
  200, `dist/uad.iife.js` returns 200 (79,169 bytes), and the live page
  converted the bundled 3.6 sample to 2.6 in the browser:
  `Converted UAD 3.6 -> UAD 2.6 (1004): 0 dropped, 1 spilled to addendum`,
  with `Structure Type: ADU` present in the Additional Features comment.
  Pages status reported `built` after the push.

### Insights (keep these; they cost real time)

1. **UAD 2.6 is not a separate schema.** A 2.6 delivery is a MISMO 2.6
   *Property Information Valuation Response* instance (root
   `VALUATION_RESPONSE`) plus GSE extension containers, and the values live in
   **attributes** (`PROPERTY@_StreetAddress`, `SALES_CONTRACT@_Amount`), while
   3.6 values live in child elements. That one fact drives both adapters.
2. **3.6 comparables are sibling `PROPERTY` nodes** with
   `ValuationUseType="SalesComparable"`, each holding a nested `COMPARABLE`
   (adjustments + `COMPARABLE_DETAIL`) and its own `PROPERTY_UNITS`,
   `SALES_HISTORIES`, `ADDRESS`. The subject is `ValuationUseType="SubjectProperty"`.
3. **3.6 comp sale price/date** are
   `SALES_HISTORIES/SALES_HISTORY/OwnershipTransferTransactionAmount` and
   `OwnershipTransferDate` (not a `SalePrice` element).
4. **Detection must look at the root element.** A 3.6 file nests
   `VALUATION_RESPONSE`, so a substring match tagged 3.6 files as 2.6.
5. **Consumed-node bookkeeping is what makes "no silent loss" real.** Reading a
   value through `read(base, path, consumed)` marks the whole chain; anything
   read with a bare `childText()` stays "unmapped" and gets double-reported.
   Always read through `read()`.
6. **Base64 heuristics:** a payload without `+`, `/` or `=` is
   indistinguishable from plain text. The guardrail also accepts a
   charset-clean run when the enclosing element name says Data/Document/Image/
   File/Base64/Embedded/Object.
7. **Attachments survive because placeholders are unmapped fields.** The
   placeholder stays in `unmappedFields` with its rebuildable path; composing
   writes the token back, then rehydration swaps in the payload. Filtering
   placeholders out of spillover keeps images out of text addendums.
8. **`URAR` and `1004` are the same form.** A 3.6-sourced record has
   `formType: 'URAR'`, so the 2.6 composer accepts `URAR` as `1004` instead of
   rejecting the conversion.
9. **`2.1` bathrooms in 2.6 means two full plus one half** (2.5), not 2.1.
10. **Spillover label format** is `Human Label: value`, one line per entry, so
    addendum text stays readable and deterministic; a 2.6 `AdditionalFeatures`
    addendum bypasses the label and round-trips byte-for-byte into the comment.
11. **Attribute reads need their own bookkeeping.** Marking a 2.6 element as
    consumed hides *all* of its attributes, so mapped attributes were reported
    as unmapped (and spilled). The 2.6 parser now tracks consumed attributes
    per node and marks only ancestors, never the element whose attribute it
    read. Symptom to remember: `PROPERTY/STRUCTURE@GrossLivingAreaSquareFeetCount`
    appearing in `report.combined`.
12. **Vite caches `dist/` in dev.** After rebuilding the bundle, restart
    `npm run dev` or the demo page keeps running the old library.

### Decisions

- Unmapped paths are format-relative (`VALUATION_ANALYSIS` for 3.6,
  `VALUATION_RESPONSE` for 2.6) and carry a `format` tag. Each composer only
  rebuilds its own format; foreign-format fields spill to the addendum.
- The codec serializes the node tree itself rather than calling
  `XMLBuilder`, so output is deterministic and the XML dependency stays
  parse-only.
- v1.0 maps the primary 1004 grid columns. Comparable rows are taken as fully
  mapped and this limitation is written into `report.notes` rather than hidden.

### Next

- Phase 5 field expansion (multi-unit, condo, manufactured home).
- Add a vendor-sourced, anonymized 2.6 file under `fixtures/private/` to
  confirm the `_ZoningComplianceType` and comparable-address attribute names.
