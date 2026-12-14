# AGENTS.md — Engineering Guidelines for uad.js

This file governs all AI coding agents and human contributors working on `uad.js`.
It is the first file to read before any change. Keep it current.

## 0. Project mission

`uad.js` parses, composes, and converts UAD 2.6 and UAD 3.6 appraisal XML in
browsers, Web Workers, and Node.js, through a single canonical **UAD 3.6 JSON**
model, with explicit telemetry for dropped, combined, and missing fields, and
automatic addendum spillover so no material property data is silently lost.

The published sister product is [UAD Viewer](https://spuds0588.github.io/uad-viewer/), a free
Chrome extension under `Spuds0588/uad-viewer`. It bundles `dist/uad.iife.js` and is the
recommended way for a person to open, read and lightly edit a UAD file. When you change a
public function or the bundle, check that the viewer still loads the file. Do not add viewer
code to this repository.

`uad.js` is a sister project to [mismo.js](https://github.com/Spuds0588/MISMO.js).
Match its conventions: a GitHub Pages site with a live demo and a docs page,
ESM source with a bundled `dist/`, `CHANGELOG`-style history, and a README
that leads with the live demo, the docs and the author links.

## 1. Architecture rules

- **Single canonical model.** `Uad36Record` (`src/model/uad36.js`) is the ONLY
  intermediate representation. Never build a direct 2.6 <-> 3.6 converter that
  bypasses it.
- **No compliance validation.** Do NOT implement GSE Appendix H rules,
  UCDP/EAD business checks, or submission blockers. Report structural
  differences; never reject valid user data edits.
- **Adapters own format knowledge.** `src/adapters/uad36/*` and
  `src/adapters/uad26/form1004/*` hold all MISMO paths. `src/index.js` only
  dispatches.

## 2. Hard environment constraints (Web Worker and isomorphic rules)

- **NEVER use `DOMParser`, `XMLSerializer`, `window`, or `document`** in
  `src/`. They do not exist in Web Workers.
- **NEVER use Node-only built-ins** (`fs`, `path`, `Buffer`, `process`,
  `worker_threads`) in `src/`. Core APIs operate on strings, plain objects,
  and standard Web types only.
- **Isolate XML parsing.** All `fast-xml-parser` usage stays inside
  `src/xml/codec.js`. Adapters work on the normalized node tree.
- `test/worker-compat.test.js` enforces all three rules. It scans executable
  code only, so comments may name the banned APIs.

## 3. Coding principles

- **YAGNI.** Build only the active milestone. No plugin registries, no unused
  form adapters, no speculative options.
- **Concise and readable.** Prefer small pure functions and declarative
  mapping tables over `if/else` chains.
- **Full-file integrity.** Keep modules small and single-purpose so a whole
  file is easy to inspect, replace, and test.
- **ESM + JSDoc.** Standard `import`/`export`, `.js` extensions on every
  relative import, clear JSDoc typedefs. No TypeScript build step in v1.0.

## 4. Data loss, spillover, and attachment rules

- **No silent data loss.** Every field dropped, coerced, spilled, or merged
  MUST be recorded in `TranslationReport` (`dropped`, `combined`, `missing`,
  `notes`) and reflected in `report.message`.
- **A new model field needs a target story.** When a parser starts mapping a
  field, the target composer must either write it or spill/report it. A model
  field that no composer writes is a silent loss.
- **Best-effort paths are allowed, but must be named.** If a MISMO path is not
  confirmed against a vendor file, record it in `TODO.md` as best-effort. The
  unmapped capture keeps the value when the path is wrong, so the failure mode
  is "not mapped", never "lost".
- **Unmapped capture.** Both parsers record unmapped leaves in
  `data.unmappedFields` as `{ path, label, value, format }`. Paths are
  relative to the format root (`VALUATION_ANALYSIS` for 3.6,
  `VALUATION_RESPONSE` for 2.6) and are rebuildable by the matching composer.
- **`missing` uses model paths.** Entries look like
  `{ targetPath: 'subject.address.street', severity: 'warn' }`, never XML
  paths, so a caller can point at the record field directly.
- **Addendum spillover (`spilloverToAddendum: true` by default).** Domain
  fields with no target data point in `3.6 -> 2.6` append to
  `PROPERTY/PROPERTY_ANALYSIS@_Comment` (Additional Features). In the other
  direction they append as a `VALUATION_COMMENTARY`.
- **Exclusion filter.** NEVER spill Base64 payloads or placeholder tokens,
  `xlink:*` attributes, `MISMOVersionID`/`MISMOReferenceModelIdentifier`,
  MIME types, or empty values into text addendums.
- **Base64 pass-through.** Long Base64 payloads are pre-stripped into opaque
  placeholders and collected in `attachments[]`. They are never decoded or
  mutated; composing rehydrates them untouched. 2.6 output embeds them at
  `REPORT/EMBEDDED_FILE/DOCUMENT`. 3.6 output cannot embed a document that has
  no placeholder (UAD 3.6 delivers documents as separate files), so the
  composer records a `report.notes` entry and leaves the payload in
  `attachments[]`. Never drop it silently.
- **2.6 grid containers.** Sale type lives on `COMPARISON_DETAIL`; view and
  location have their own extension containers. Do not put them on
  `COMPARABLE_SALE`.
- **One 2.6 adapter, many forms.** The form registry in
  `src/adapters/uad26/forms.js` names each form. Add a form there and in the
  shared parse/compose, not as a copy of the 1004 adapter.
- **Values stay strings.** Money, ratings, and padded identifiers are never
  coerced to JS numbers; only true measurements become numbers in the model.

## 5. Console logging standards

Log via `src/utils/logger.js` with scoped prefixes
(`[uad-js:detect]`, `[uad-js:parse]`, `[uad-js:compose]`, `[uad-js:codec]`).
Log lifecycle milestones (detected format, structure/comparable/attachment
counts, `report.message`). Field-by-field detail only behind
`options.debug === true`. Tests pass `{ silent: true }`.

## 6. Legal, licensing, and PII hygiene (public repo)

- **ZERO MISMO/GSE artifacts.** Never commit MISMO XSD schemas, LDD YAML
  files, or copyrighted Fannie Mae / Freddie Mac PDFs or appendix exports.
- **ZERO real appraisal data / PII.** Every file in `fixtures/` and `test/`
  is 100% synthetic. Real vendor files stay under gitignored
  `fixtures/private/`.
- **Anonymize before you test.** Run `node scripts/anonymize.mjs <file>` to
  write a synthetic copy under `fixtures/private/anonymized/`. The script
  replaces names, addresses, parcel IDs, license IDs and file IDs. Never commit
  the result.
- When in doubt, do not commit the file.

## 7. Workspace hygiene

Keep the workspace small and reproducible. Clean up after every task:

- Stop dev servers, Vite processes, and any background watcher you started.
  Do not leave them running between tasks.
- Delete throwaway files, scratch scripts, screenshots, and browser profiles
  from the project; keep temporary files in the system temp folder.
- Do not keep large logs. Pipe verbose output through `tail` or `head`.
- Prefer `npm test` targeted at the changed suite over whole-repo sweeps.
- Never commit `node_modules/`, `.env` files, or private fixtures.
- Re-run `git status --short` after a task; the tree should only contain the
  files that task meant to change.

## 8. Documentation currency (required)

Documentation is part of every change, not a follow-up:

- `TODO.md` is the live plan. Mark items done in the same commit that
  finishes them, with the date.
- `HISTORY.md` is the log. Add an entry for every sub-phase and every
  non-obvious insight (a MISMO path discovery, a bug cause, a design
  decision) the moment you learn it.
- `README.md` documents the current public behavior. If the API, the model, the mapping coverage, or a limitation changes, update the README in the same commit.
- `docs/ai-agents.md` and `llms.txt` are the agent-facing entry points. If the
  install steps or the public functions change, update them in the same commit.
- `docs/index.html` is the public documentation page. Keep it in step with the
  README when the public functions or the mapping coverage change.
- Never delete history to make the log clean. Correct it.

Record progress aggressively: it is cheaper to write a paragraph now than to
rediscover a mapping later.

## 9. Sub-phase workflow (do not skip a step)

A **sub-phase** is one coherent slice: the core spine, the 3.6 adapter, the
2.6 adapter, the site, and so on.

1. Build the slice.
2. Run `npm test` and `npm run build` on the dev machine. Both must be clean.
3. Update `TODO.md`, `HISTORY.md`, and `README.md`.
4. Commit with a message that says why, and push to `origin main`.
5. Verify production: confirm the GitHub Pages build succeeded and the live
   page/download works (`gh api repos/Spuds0588/UAD.js/pages`, then fetch the
   page). Record the verification in `HISTORY.md`.
6. Clean up (section 7).

If a step fails, fix the cause. Never skip a test, weaken an assertion, or
hide an error to move on.

## 10. Definition of done for any change

1. `npm test` passes (Node's native test runner), including
   `test/stress.test.js` for large files.
2. `npm run build` produces `dist/uad.js`, `dist/uad.umd.cjs`, `dist/uad.iife.js`.
3. `test/worker-compat.test.js` passes (no DOM/Node globals leaked).
4. Any new or changed mapping has a synthetic round-trip or spillover
   assertion in `test/`.
5. Docs are updated (section 8), and no real appraisal data was added.
