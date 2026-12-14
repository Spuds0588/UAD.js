# UAD.js

> **Viewer:** <https://spuds0588.github.io/uad-viewer/> — UAD Viewer, a free Chrome extension built on this library, to open, read and lightly edit a UAD file
> **Converter:** <https://spuds0588.github.io/UAD.js/convert/> — drop a UAD file and download the other format in your browser
> **Home:** <https://spuds0588.github.io/UAD.js/> — the library, guides and install steps
> **Docs:** <https://spuds0588.github.io/UAD.js/docs/> — public functions, data model, coverage and questions
> **Author:** [Corey Burns (Spuds0588)](https://github.com/Spuds0588) · [LinkedIn](https://www.linkedin.com/in/coreytburns) · [Linktree](https://linktr.ee/CoreyBurns) — open to consulting on MISMO / UAD / UCD integrations

Parse, compose, and translate UAD 2.6 ↔ UAD 3.6 appraisal XML, including older MISMO 3.3–3.5 appraisal responses, in browsers, Web Workers, and Node via a UAD 3.6 JSON model.

`uad.js` is the sister project to [mismo.js](https://github.com/Spuds0588/MISMO.js). It is built for the transition window: UAD 3.6 has been required since **November 2, 2026**, and UAD 2.6 retires **June 28, 2027**.

## Status

Version 1.0.0. The v1 roadmap is complete: the canonical model, both parsers
and composers, UAD 2.6 Forms 1004, 1073, 1025, 1004C, 1004MC and 1004D, the
anonymized testbed, and the live demo. Guides and search content are a
post-v1 addition. MISMO 3.3–3.5 appraisal responses
are a post-v1.0 addition and upgrade to UAD 3.6. Open items are listed in
`TODO.md` under "Pending items".

## Guides

Short answers to common questions, with working code:

- [Open a UAD XML file](https://spuds0588.github.io/UAD.js/guides/open-uad-xml/) without vendor software.
- [Convert UAD XML to JSON](https://spuds0588.github.io/UAD.js/guides/uad-xml-to-json/) in Node.js or the browser.
- [Convert UAD 2.6 to UAD 3.6](https://spuds0588.github.io/UAD.js/guides/convert-uad-2-6-to-3-6/), including the field changes.

The guide pages exist for search and answer engines. They are live and listed in
`sitemap.xml` and `llms.txt`, but the site navigation does not link them, so a reader stays
on the home page, the converter or the docs.

The converter page runs the library on a dropped file: <https://spuds0588.github.io/UAD.js/convert/>.

## UAD Viewer

[UAD Viewer](https://spuds0588.github.io/uad-viewer/) is the sister product: a free Chrome
extension that bundles `dist/uad.iife.js` and puts a report on screen. It opens a UAD 2.6 or
3.6 file with a double-click, shows the mapped fields in report order, edits a field, views
the embedded photos and documents, compares two files, exports a PDF, and saves back to
either format. The XML is written by this library, so the viewer builds no XML by hand.

Send a reader there when they only need to look at or lightly edit a file. Send a developer
to the install steps above. Files stay on the computer in both cases.

## Features

- **One canonical model.** Every parse produces a `Uad36Record`; every compose reads one. There is no direct 2.6 ↔ 3.6 converter to drift out of sync.
- **Loss is reported, never silent.** Each operation returns a `TranslationReport` with `dropped`, `combined`, `missing`, and a one-line `message`.
- **Addendum spillover on by default.** ADU structures, extra structures, defects, commentary, and unmapped fields that 2.6 cannot hold are appended to the 1004 Additional Features comment instead of being dropped.
- **Unknown fields are kept.** Both parsers capture unmapped leaves with a rebuildable path, so a 3.x → 3.6 round trip keeps domain values the v1 mapping does not name yet.
- **Update and completion reports.** UAD 3.6 `ValuationUpdate` / `ValuationCompletion` and UAD 2.6 Form 1004D parse and compose with their narratives, defects and skipped approach sections.
- **Large Base64 stays out of the JSON.** Payloads are extracted into `attachments[]` as opaque strings, then rehydrated untouched on output.
- **Web Worker and Node safe.** No DOM APIs, no Node built-ins in `src/`; the XML library is isolated in one module.

## Install and test

```bash
git clone https://github.com/Spuds0588/UAD.js.git
cd UAD.js
npm install
npm test        # Node native test runner, synthetic fixtures only
npm run build   # dist/uad.js, dist/uad.umd.cjs, dist/uad.iife.js
npm run dev     # local copy of the site, including the converter
```

`npm test` runs nine suites: round trip and conversion, spillover and telemetry, worker compatibility, the public API contract, stress tests (a 120-comparable 3.6 file with a 1.2 MB Base64 payload, and a 100-comparable 2.6 file), the anonymizer, the 2.6 forms, older MISMO 3.3–3.5 appraisal responses, and the real-world regression guards.

## For AI coding agents

Agents should start with [`docs/ai-agents.md`](./docs/ai-agents.md). It has the install steps, the public functions, the integration rules, test guidance and the issue-reporting rules. `llms.txt` points to it too.

If you find a bug or a missing mapping, open an issue at <https://github.com/Spuds0588/UAD.js/issues> with the smallest synthetic file that reproduces it. Remove or replace all personal data (PII) first. Never attach a real appraisal.

## Usage

### Parse anything

```javascript
import { parseUad } from 'uad.js';

const { sourceFormat, formType, data, attachments, report } = parseUad(xmlString, {
  debug: false
});

// sourceFormat: '3.6' | '3.5'..'3.0' | '2.6'
// formType: 'URAR' (3.6) | '1004' | '1073' | '1025' | '1004C' | '1004MC' | '1004D' (2.6)
// data: Uad36Record
// report: TranslationReport, with a one-line parse summary:
//   'Parsed UAD 3.6 (URAR): 2 structure(s), 2 comparable(s), 16 unmapped field(s), 0 attachment(s).'
```

### Compose a target format

```javascript
import { composeUad } from 'uad.js';

const { xml, report } = composeUad(data, {
  target: '2.6',              // '2.6' | '3.6'
  formType: '1004',
  attachments,                // pass back what parseUad returned
  spilloverToAddendum: true,  // default
  debug: false
});
```

`formType` selects the 2.6 form: `1004` (default), `1073`, `1025`, `1004C`,
`1004MC` or `1004D`. The parser reads the form code from the file.

### One-call conversion

```javascript
import { convertUad } from 'uad.js';

const { xml, data, attachments, report } = convertUad(xmlString, {
  target: '2.6',
  spilloverToAddendum: true
});

console.log(report.message);
// Converted UAD 3.6 -> UAD 2.6 (1004): 0 dropped, 5 combined/spilled to addendum, 0 missing.
```

### Detect the format

```javascript
import { detectUadFormat } from 'uad.js';

detectUadFormat(xmlString); // '3.6' | '3.5'..'3.0' | '2.6' | 'custom' | 'unknown'
```

### Older MISMO 3.3–3.5

A MISMO 3.3–3.5 `MESSAGE` that contains an appraisal `VALUATION_RESPONSE` is
detected as its exact version, for example `3.4`. The 3.0–3.2 schemas do not
define `VALUATION_RESPONSE`, so a valid appraisal packet starts at 3.3; a
3.0–3.2 file that contains one is still accepted. It parses into the same
`Uad36Record` and upgrades to UAD 3.6 by default. Fields that moved between 3.x
and 3.6 are read with path fallbacks; anything still unmapped stays in
`unmappedFields` and is restored on 3.6 output. A 3.x message without an
appraisal response stays unsupported. 3.6-only fields may be blank after the
upgrade.

The synthetic fixtures cover the three real older appraisal layouts: a 3.3
small income property with a rent schedule (Form 1025), a 3.4 single family
home (Form 1004), and a 3.5 manufactured home (Form 1004C). Each one upgrades
to 3.6 and converts to its matching 2.6 form.

### Detect the 2.6 form

```javascript
import { detectUadForm } from 'uad.js';

detectUadForm(data); // '1004' | '1073' | '1025' | '1004C' | '1004MC' | '1004D'
```

A 3.6 URAR covers every property type. `detectUadForm` reads the property type
and unit count from the model, so a condo becomes Form 1073 and a manufactured
home becomes Form 1004C without a manual `formType`.

## Browser, no build step

`dist/` bundles the XML parser, so a single `<script>` tag is enough:

```html
<input type="file" id="file" accept=".xml" />
<pre id="out"></pre>

<script src="https://cdn.jsdelivr.net/gh/Spuds0588/UAD.js@main/dist/uad.iife.js"></script>
<script>
  document.getElementById('file').addEventListener('change', async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const { xml, report } = UadJS.convertUad(await file.text(), { target: '2.6' });
    document.getElementById('out').textContent = report.message + '\n\n' + xml;
  });
</script>
```

ES modules work too:

```html
<script type="module">
  import { convertUad } from 'https://cdn.jsdelivr.net/gh/Spuds0588/UAD.js@main/dist/uad.js';
</script>
```

### In a Web Worker

```javascript
import { convertUad } from 'uad.js';

self.onmessage = (event) => {
  const { xml, report } = convertUad(event.data.xml, { target: '3.6' });
  self.postMessage({ xml, report });
};
```

## The canonical Uad36Record

```javascript
{
  metadata: { sourceFormat, appraisalId, formType, effectiveDate, reportDate },
  assignment: {
    lenderName, lenderAddress, amcName, borrowerNames: [],
    appraiser: { name, licenseId, licenseType, state, companyName },
    contract: { salePrice, contractDate, isArmLength, concessionAmount }
  },
  subject: {
    address: { street, unit, city, state, zip, county }, legalDescription, parcelId,
    propertyType, unitCount,
    condo: { projectName, hoaDues, hoaPeriod, unitsInProject, projectPhase },
    manufactured: { hudTag, serialNumber, titleNumber, foundationType },
    rentSchedule: [{ unit, monthlyRent, leaseTerm }]
  },
  site: { areaSqFt, areaDescription, zoningCode, zoningCompliance },
  neighborhood: {
    name, locationType, builtUp, propertyValuesTrend,
    marketTrend: { months, medianSalePrice, daysOnMarket, supplyMonths, activeListings, totalSales }
  },
  improvements: {
    overallQuality, overallCondition,
    structures: [{
      structureType: 'PrimaryDwelling' | 'ADU' | ...,
      yearBuilt, glaSqFt, totalRooms, bedrooms, bathrooms,
      conditionRating, qualityRating,
      defects: [{ component, severity, description, costToRepair }]
    }]
  },
  salesComparison: {
    comments,
    comparables: [{
      index, address: { street, city, state, zip },
      salePrice, saleDate, saleType, dataSource, verificationSource,
      glaSqFt, bedrooms, bathrooms, yearBuilt, lotSizeSqFt,
      garageSpaces, basementFinishedSqFt, view, location,
      condition, quality, netAdjustment, adjustedSalePrice,
      proximityMiles, weight
    }]
  },
  reconciliation: {
    indicatedValue, salesComparisonValue, costApproachValue,
    incomeApproachValue, asIsCondition, finalComments
  },
  addenda: [{ title, text }],
  relationships: [{ arcrole, from, to }],
  unmappedFields: [{ path, label, value, format }]
}
```

Enumerations use the UAD 3.6 words (`C1`–`C6`, `Q1`–`Q6`, `Over75`, `25To75`,
`Under25`, `Legal`, `LegalNonconforming`, …). The 2.6 adapter bridges its own
enums (`Over75Percent`, `MM/YY` dates, `2.1` bathrooms) at the format edge.

Version 1.0.0 completes the roadmap. The model carries property type, condo,
manufactured-home, rent-schedule, market-trend and primary grid-column fields.
The 3.6 adapter maps them. The 2.6 adapter maps the ones each form can hold and
spills the rest to the addendum.

## The TranslationReport

```javascript
{
  sourceFormat: '3.6',
  targetFormat: '2.6',
  formType: '1004',
  dropped: [{ sourcePath, reason, valuePreview }],
  combined: [{ sourcePaths: [], targetPath, strategy: 'addendum', note }],
  missing: [{ targetPath: 'subject.address.street', severity: 'warn' | 'error' }],
  notes: [],
  message: 'Converted UAD 3.6 -> UAD 2.6 (1004): 0 dropped, 5 combined/spilled to addendum, 0 missing.'
}
```

`missing` entries use model paths, not XML paths, so a caller can point at the
record field directly. `dropped` is only populated when a field can neither map
nor spill, for example when `spilloverToAddendum: false`. `notes` carries
non-field facts, such as an attachment that the target format cannot embed.

## Mapping coverage in v1.0

| Area | UAD 3.6 | UAD 2.6 |
| --- | --- | --- |
| Subject address, legal, parcel | yes | yes |
| Contract price/date/arms length | yes | yes |
| Parties, appraiser license | yes | yes |
| Site, zoning, neighborhood | yes | yes |
| Property type, units, condo/HOA, manufactured | yes | type + condo/HOA; units on 1025, manufactured on 1004C |
| Rent schedule (2-4 unit) | yes | yes (1025) |
| Market trend | yes | yes (1004MC) |
| Primary comparable grid columns | yes | yes |
| Improvements, GLA, rooms, baths | yes (multi-structure) | first structure |
| ADU structures | yes | spills to addendum |
| Defects + repair cost | yes | 1004D `REPAIRS`; other 2.6 forms spill to addendum |
| Sales comparison grid | yes | yes (primary columns; 1004D has no grid) |
| Approaches and reconciliation | yes | yes (1004D skips approaches) |
| Commentary / addenda | yes | Additional Features comment |
| Embedded Base64 documents | yes | yes (`REPORT/EMBEDDED_FILE`) |
| Appraisal update / completion | yes (document type + blocks) | yes (1004D update and completion; blocks, defects and skipped approaches) |
| 2.6 form adapters | URAR, AppraisalUpdate, CompletionReport | 1004, 1073, 1025, 1004C, 1004MC, 1004D |
| MISMO 3.3–3.5 appraisal input | upgrades on parse | converts through the 3.6 model |

Known gaps:

- A MISMO 3.3–3.5 upgrade starts from an older schema. Fields that only exist in
  3.6 (for example newer UAD codes or containers) are blank until they are
  filled in.
- A 2.6 → 3.6 conversion cannot embed the document in the 3.6 output, because
  UAD 3.6 delivers documents as separate files. The payload stays in
  `attachments[]` and `report.notes` says so.
- The 3.6 composer writes data-source `RELATIONSHIPS` arcs for comparable
  `dataSource` / `verificationSource`, and carries other relationship arcs
  (signatory, defect) in `relationships[]`.

- 2.6 comparable rows are treated as fully mapped; grid columns the v1 slice
  does not name are not carried. This is stated in `report.notes`.
- A 2.6 sale date is `MM/YY`, so the model keeps `YYYY-MM` and the day is lost.
- 3.6 output covers the URAR, appraisal update and completion reports. 2.6
  output covers Forms 1004, 1073, 1025, 1004C, 1004MC and 1004D.
- `neighborhood.marketTrend` is read from 3.6 `MARKET_INVENTORIES` and
  written back. The 2.6 1004MC form carries the four summary fields; the 3.6
  output also carries the active-listing and total-sales counts.
- Comparable `dataSource` and `verificationSource` are read from 3.6
  `DATA_SOURCE` relationships and written back. A 2.6 output spills them to the
  addendum because the 2.6 grid paths are not confirmed.
- A 2.6 output spills `subject.unitCount` (the 1004 is a one-unit form),
  `subject.manufactured.*` (1004C), `subject.rentSchedule.*` (1025/1007), and
  `subject.propertyType` when it is `MultiFamily`.
- Some 3.6 paths are best-effort and need a vendor file to confirm:
  `PROPERTY_DETAIL/PropertyType`, `PropertyUnitCount`, the PROJECT HOA fields,
  the MANUFACTURED_HOME fields, and the rent schedule. The SFREP vendor file
  confirmed the nested comparable unit, garage, basement and acre paths. A
  value at a different path is still captured as an unmapped field, so it is
  not lost. The 2.6 sale type, view and location paths are confirmed from the
  UAD 2.6 specification; the other 2.6 grid attributes are best-effort.

No compliance validation is performed. `uad.js` reports structural
differences; it never rejects a valid appraisal edit with GSE business rules.

## Real-file corpus

The public suite uses synthetic fixtures only. A separate, gitignored corpus
downloads public UAD and MISMO files from four independent sources and runs
them:

```bash
npm run corpus
```

The sources, URLs and expected results are in `scripts/real-corpus.json` and
`docs/real-corpus.md`. The fetch needs `unzip` on the PATH. The files are not
committed. The corpus has 20 files: 19 pass, 1 unsupported, 0 fail. The one
unsupported file is documented in `docs/real-corpus.md`.

## Private test files

Real vendor files stay out of the repo. Put them in `fixtures/private/`
(gitignored) and run:

```bash
node scripts/anonymize.mjs fixtures/private/vendor.xml
```

The script writes a synthetic copy to `fixtures/private/anonymized/` and
replaces names, addresses, parcel IDs, license IDs and file IDs. The copy still
parses and converts, so it is safe to use for local checks. Do not commit it.

## Project files

- `AGENTS.md` — engineering rules, including workspace hygiene and the
  sub-phase workflow.
- `docs/ai-agents.md` — guide for AI coding agents that add the library, with
  the issue-reporting and PII rules.
- `docs/index.html` — the public documentation page served on the site.
- `guides/` — the guide hub and the problem-and-solution articles.
- `convert/` — the browser converter page, which runs the built bundle.
- `site.css` — shared styles for the home page and the docs page.
- `llms.txt` — short pointer file for LLM tools.
- `TODO.md` — the live plan and known gaps.
- `HISTORY.md` — the build log and hard-won MISMO path insights.
- `fixtures/synthetic/` — 100% synthetic UAD 2.6, UAD 3.6 and MISMO 3.3–3.5 files.

## License

MIT. See [LICENSE](./LICENSE).

No MISMO schemas, GSE appendices, or real appraisal data are distributed with
this project.
