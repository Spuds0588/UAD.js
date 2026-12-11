# UAD 3.6 Conversion Library Con | Google AI Studio

> Exported from https://aistudio.google.com/prompts/1XAxUmTRJl0rYev9NqhMvVHjRnj5nm32R on 2026-12-11 11:40 · AI Studio

# UAD 3.6 Conversion Library Considerations

22,169  tokens

Model 11:21 AM

Model 11:25 AM

Model 11:33 AM

Great - no write up a master dev doc in markdown. It should include PRD, Implimentation guide, dev task list, and agents.md. reply with the contents of that master dev doc

Model 11:36 AM

# UAD.js — Master Development Document

> **Working Title:** uad.js (sister project to mismo.js)
> **Target Scope:** v1.0 (UAD 2.6 Form 1004 URAR ↔ UAD 3.6 URAR)
> **Status:** Spec Locked / Ready for Phase 0 Implementation

---

# Part 1: Product Requirements Document (PRD)

## 1.1 Problem & Opportunity

With the UAD 3.6 mandate taking effect November 2, 2026 and UAD 2.6 retiring June 28, 2027, appraisal management companies (AMCs), lenders, and appraisal software vendors face a painful transition window:

## 1.2 Product Vision

An isomorphic, public open-source JavaScript library (uad.js) that parses, composes, and translates appraisal XML records between UAD 2.6 and UAD 3.6 via an intuitive **UAD 3.6 JSON** representation—with explicit telemetry for dropped, combined, and missing fields, and automatic addendum spillover so no material property data is silently lost.

## 1.3 Target Users & Runtimes

## 1.4 Prioritized Requirements

### P0 — Must Have (v1.0 MVP)

### P1 — Should Have (v1.0 MVP)

### P2 — Post-v1 Sub-Phases

## 1.5 Strict Non-Goals (YAGNI)

---

# Part 2: Implementation Guide

## 2.1 Locked Architectural Decisions

## 2.2 Repository Layout

```
uad.js/
├── AGENTS.md
├── package.json
├── README.md
├── src/
│   ├── index.js                      # Public API: parseUad, composeUad, convertUad, detectUadFormat
│   ├── model/
│   │   ├── uad36.js                  # createUad36Record() factory & JSDoc typedefs
│   │   └── report.js                 # createReport() telemetry collector & summary formatter
│   ├── xml/
│   │   └── codec.js                  # Isolated fast-xml-parser wrapper + Base64 pre-strip/rehydrate
│   ├── utils/
│   │   ├── logger.js                 # Scoped console diagnostics ([uad-js:*])
│   │   ├── path.js                   # Safe get/set/flatten helpers for nested objects
│   │   └── spillover.js              # Deterministic addendum formatting & exclusion filters
│   └── adapters/
│       ├── uad36/
│       │   ├── parse.js              # UAD 3.6 XML AST -> { data, attachments, report }
│       │   └── compose.js            # { data, attachments } -> UAD 3.6 XML AST (builds xlink arcs)
│       └── uad26/
│           └── form1004/
│               ├── mapping.js        # Declarative 1004 <-> 3.6 field/enum lookup tables
│               ├── parse.js          # UAD 2.6 1004 XML AST -> { data, attachments, report }
│               └── compose.js        # { data, attachments } -> UAD 2.6 1004 XML AST + spillover
├── fixtures/
│   └── synthetic/
│       ├── uad26-1004-basic.xml      # Synthetic UAD 2.6 Form 1004 test file
│       └── uad36-urar-basic.xml      # Synthetic UAD 3.6 URAR test file
└── test/
    ├── roundtrip.test.js             # Parse/compose/convert tests using node:test
    ├── spillover.test.js             # Dropped/combined/addendum telemetry tests
    └── worker-compat.test.js         # Verifies zero DOM/Node-builtin leakage
```

## 2.3 Public API Contract

```
// 1. Parse XML -> Canonical 3.6 JSON + Attachments + Report
const { sourceFormat, formType, data, attachments, report } = parseUad(xmlString, options);

// 2. Compose Canonical 3.6 JSON -> Target XML + Report
const { xml, report } = composeUad(data, {
  target: '2.6',              // '2.6' | '3.6'
  formType: '1004',           // used when target === '2.6'
  attachments,                // optional array from parseUad
  spilloverToAddendum: true,  // default: true
  debug: false                // enables verbose console logs
});

// 3. One-Call File-In / File-Out Conversion (ideal for Web Workers)
const { xml, data, attachments, report } = convertUad(xmlString, {
  target: '2.6',
  formType: '1004',
  spilloverToAddendum: true,
  debug: false
});
```

## 2.4 Canonical Uad36Record JSON Shape (v1 Vertical Slice)

The JS model stays intuitive and tree-structured (no manual xlink:labels or RELATIONSHIP tables required from callers):

```
{
  metadata: {
    sourceFormat: '3.6',         // '3.6' | '2.6' | 'custom'
    appraisalId: '',
    formType: 'URAR',            // 'URAR' (3.6) or origin hint
    effectiveDate: '',           // ISO YYYY-MM-DD
    reportDate: ''
  },
  assignment: {
    lenderName: '',
    amcName: '',
    borrowerNames: [],
    appraiser: { name: '', licenseId: '', state: '' },
    contract: { salePrice: null, contractDate: '', isArmLength: null }
  },
  subject: {
    address: { street: '', unit: '', city: '', state: '', zip: '', county: '' },
    legalDescription: '',
    parcelId: ''
  },
  site: {
    areaSqFt: null,
    zoningCode: '',
    zoningCompliance: ''         // e.g. 'Legal', 'LegalNonconforming'
  },
  neighborhood: {
    locationType: '',            // 'Urban' | 'Suburban' | 'Rural'
    builtUp: '',                 // 'Over75' | '25To75' | 'Under25'
    propertyValuesTrend: ''      // 'Increasing' | 'Stable' | 'Declining'
  },
  improvements: {
    overallQuality: '',          // 'Q1'..'Q6'
    overallCondition: '',        // 'C1'..'C6'
    structures: [
      {
        structureType: 'PrimaryDwelling', // 'PrimaryDwelling' | 'ADU' | 'DetachedGarage'
        yearBuilt: null,
        glaSqFt: null,
        totalRooms: null,
        bedrooms: null,
        bathrooms: null,
        defects: [
          { component: '', severity: '', description: '' }
        ]
      }
    ]
  },
  salesComparison: {
    comparables: [
      {
        index: 1,
        address: { street: '', city: '', state: '', zip: '' },
        salePrice: null,
        saleDate: '',
        glaSqFt: null,
        condition: '',
        quality: '',
        netAdjustment: null,
        adjustedSalePrice: null
      }
    ]
  },
  reconciliation: {
    indicatedValue: null,
    salesComparisonValue: null,
    costApproachValue: null,
    incomeApproachValue: null,
    finalComments: ''
  },
  addenda: [
    // { title: 'General Addendum', text: '...' }
  ],
  unmappedFields: [
    // Captured dynamically on parse so unknown domain fields aren't silently lost:
    // { path: 'DEAL/COLLATERAL/...', label: 'SolarOwnership', value: 'Leased' }
  ]
}
```

## 2.5 Attachment Handling Strategy (Large Base64 Guardrail)

Appraisal XMLs regularly contain 10–50MB of Base64 images and PDFs.

## 2.6 Telemetry (report) & Addendum Spillover Rules

Every operation builds a TranslationReport:

```
{
  sourceFormat: '3.6',
  targetFormat: '2.6',
  dropped: [
    // Only fields that could NEITHER map 1:1 NOR spill to addendum
    { sourcePath: '...', reason: 'No target representation and spillover disabled', valuePreview: '...' }
  ],
  combined: [
    // Many-to-one collapses or addendum spills
    {
      sourcePaths: ['improvements.structures[1]', 'improvements.structures[0].defects[0]'],
      targetPath: 'addenda[Overflow]',
      strategy: 'addendum', // 'addendum' | 'concat' | 'coerced'
      note: 'ADU structure and itemized defect appended to 1004 Additional Comments'
    }
  ],
  missing: [
    // Target fields expected by target form that were blank/absent in source
    { targetPath: 'subject.address.county', severity: 'warn' }
  ],
  message: 'Converted UAD 3.6 -> UAD 2.6 (1004): 0 dropped, 2 combined/spilled to addendum, 1 missing.'
}
```

### Addendum Spillover Rules

## 2.7 MISMO Serialization Specifics

## 2.8 Console Logging Standards

All modules use src/utils/logger.js with consistent prefixes so PMs/testers can paste console output directly into bug reports:

---

# Part 3: Dev Task List

### Phase 0: Repository & Test Harness Setup

### Phase 1: Core Spine (Model, Codec, Telemetry)

### Phase 2: UAD 3.6 Parser & Composer (Vertical Slice)

### Phase 3: UAD 2.6 Form 1004 Parser & Composer (Vertical Slice)

### Phase 4: Worker Compatibility & Stress Testing

### Phase 5: Field Expansion & Anonymized Real-World Testbed

### Phase 6: Post-v1 Sub-Phases (Additional 2.6 Forms)

---

# Part 4: AGENTS.md

```
# AGENTS.md — Engineering Guidelines for uad.js

This file governs all AI coding agents and human contributors working on `uad.js`.

## 1. Mission & Core Architecture
- `uad.js` parses, composes, and converts UAD 2.6 and UAD 3.6 appraisal XML records in browsers, Web Workers, and Node.js.
- **Single Canonical Model:** `Uad36Record` (`src/model/uad36.js`) is the ONLY intermediate representation. Never build direct `2.6 <-> 3.6` converters bypassing `Uad36Record`.
- **No Compliance Validation:** Do NOT implement GSE Appendix H rules, UCDP/EAD business checks, or submission blockers. Report structural differences; never reject valid user data edits.

## 2. Hard Environment Constraints (Web Worker & Isomorphic Rules)
- **NEVER use `DOMParser`, `XMLSerializer`, `window`, or `document`** in `src/` — they do not exist in Web Workers.
- **NEVER use Node-only built-ins (`fs`, `path`, `Buffer`, `process`, `worker_threads`)** in `src/`. All core APIs must operate strictly on strings, plain JS objects, and standard Web `Uint8Array` / `TextEncoder` if needed.
- **Isolate XML parsing:** All XML library usage (`fast-xml-parser`) MUST stay inside `src/xml/codec.js`. Adapters operate on normalized JS XML trees, never raw parser options.

## 3. Coding Principles
- **YAGNI:** Build only what is required for the active milestone. Do not add speculative abstractions, plugin registries, or unused form adapters.
- **Prefer Concise, Readable Code:** Favor clean one-line solutions, pure functions, and declarative mapping tables over sprawling `if/else` chains.
- **Full-File Integrity:** Keep modules small and single-purpose so full files are easy to inspect, replace, and test.
- **ESM + JSDoc:** Use standard ES Modules (`import`/`export`) with `.js` extensions on all relative imports and clear JSDoc typedefs.

## 4. Data Loss, Spillover & Attachment Rules
- **No Silent Data Loss:** Every domain field dropped, coerced, or merged MUST be recorded in `TranslationReport` (`dropped`, `combined`, `missing`) and reflected in `report.message`.
- **Addendum Spillover (`spilloverToAddendum: true` by default):** Unmapped or overflowing *domain* fields in `3.6 -> 2.6` must append cleanly to the target addendum/comments section.
- **Exclusion Filter:** NEVER spill `attachments[]` Base64 payloads, `xlink:*` attributes, `MISMOVersionID`, or null/empty values into text addendums.
- **Base64 Pass-Through:** Extract embedded Base64 blobs into `attachments[]` as opaque strings and pass them straight back into output XML untouched. Never decode or mutate binary data.

## 5. Console Logging Standards
- Always log via `src/utils/logger.js` with scoped prefixes (`[uad-js:detect]`, `[uad-js:parse]`, `[uad-js:compose]`, `[uad-js:spillover]`, `[uad-js:report]`).
- Log high-level lifecycle milestones (format detected, attachment count, final `report.message`) and gate verbose field-by-field dumps behind `options.debug === true`.

## 6. Legal, Licensing & PII Hygiene (Public Repo)
- **ZERO MISMO/GSE Artifacts:** Never commit MISMO XSD schemas, LDD YAML files, or copyrighted Fannie Mae / Freddie Mac PDFs/appendices into this repository.
- **ZERO Real Appraisal Data / PII:** All files in `fixtures/` and `test/` MUST be 100% synthetic. Never commit real borrower names, property addresses, appraiser license numbers, or vendor production XMLs. Place any local vendor test files under gitignored `fixtures/private/`.

## 7. Definition of Done for Any Change
1. `npm test` passes cleanly using Node's native test runner (`node --test`).
2. `test/worker-compat.test.js` passes (confirming zero forbidden DOM/Node globals in `src/`).
3. Any newly mapped or changed field includes a synthetic round-trip or spillover assertion in `test/`.
```

---

### Ready for Next Step

If this Master Dev Doc looks right to you, confirm and I will start **Phase 0 + Phase 1** by outputting the initial full files (package.json, AGENTS.md, src/utils/logger.js, src/model/uad36.js, src/model/report.js, and synthetic starter fixtures) one file at a time for easy drop-in testing.

What should it's GitHub repo name and shirt description be?

Model 11:38 AM

To mirror your sister project (mismo.js), keep the naming exact and obvious:

### Recommended Repo Name

**uad.js**

---

### Short Description Options (GitHub "About" field)

**Primary Recommendation (clear, technical, zero buzzwords — 147 chars):**

> Isomorphic JS library to parse, compose, and convert UAD 2.6 & UAD 3.6 appraisal XML via a 3.6 JSON model with explicit loss and addendum telemetry.

**Shorter / Punchier (115 chars):**

> Parse, compose, and translate UAD 2.6 ↔ UAD 3.6 appraisal XML in browsers, Web Workers, and Node via UAD 3.6 JSON.

**Migration-Focused (136 chars):**

> JavaScript bridge for UAD 2.6 and UAD 3.6 appraisal records—browser/Node compatible with automatic addendum spillover and loss reporting.

---

### Suggested GitHub Topics

uad uad-3-6 uad-2-6 mismo appraisal real-estate xml-parser javascript web-worker isomorphic

---

My vote is **uad.js** + the **Primary Recommendation**—it tells an engineer what it does, what formats it bridges, what the internal model is, and how it handles data loss in one sentence. Ready to kick off Phase 0 & Phase 1 files whenever you say go.

Google AI models  may make mistakes, so double-check outputs.

Use Arrow Up and Arrow Down to select a turn, Enter to jump to it, and Escape to return to the chat.

Drop files here

## Run settings

### Thinking level

High

Tools

Structured outputs

Code execution

Function calling

Grounding with Google Search

### URL context

Advanced settings
