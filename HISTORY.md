# HISTORY — uad.js build log

Newest first. Every entry records what changed, what was learned, and what was
verified. Dates are ISO.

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
