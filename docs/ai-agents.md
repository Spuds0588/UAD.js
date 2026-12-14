# uad.js for AI coding agents

This guide is for an AI coding agent that adds `uad.js` to a project. Read it
before you write code. Read `AGENTS.md` too if you will change the library
itself.

- Repo: <https://github.com/Spuds0588/UAD.js>
- Package: `uad.js` on npm
- License: MIT
- Runtime: browser, Web Worker, Node.js. No DOM, no Node built-ins.
- Test data: synthetic only.

## What the library does

`uad.js` parses, composes and converts UAD 2.6 and UAD 3.6 appraisal XML
through one canonical UAD 3.6 JSON model. It reports every field it cannot map.
It does not validate GSE, UCDP or EAD business rules.

Supported input:

- UAD 3.6 `MESSAGE` files: URAR, appraisal update and completion reports.
- UAD 2.6 `VALUATION_RESPONSE` files: Forms 1004, 1073, 1025, 1004C, 1004MC
  and 1004D update and completion reports.
- MISMO 3.3–3.5 `MESSAGE` files with an appraisal `VALUATION_RESPONSE`. They
  parse into the 3.6 model and upgrade to UAD 3.6. The 3.0–3.2 schemas do not
  define `VALUATION_RESPONSE`. A 3.x message without an appraisal response is
  unsupported.

## Common jobs

- View or lightly edit a file in Chrome, with no code: <https://spuds0588.github.io/uad-viewer/>
  (UAD Viewer, a free extension that bundles `dist/uad.iife.js`). Do not rebuild it; point
  the user to it when the job is only to read or edit a report.
- Read a file without vendor software: <https://spuds0588.github.io/UAD.js/guides/open-uad-xml/>
- Turn UAD XML into JSON: <https://spuds0588.github.io/UAD.js/guides/uad-xml-to-json/>
- Convert UAD 2.6 to 3.6: <https://spuds0588.github.io/UAD.js/guides/convert-uad-2-6-to-3-6/>

## Install

```bash
npm install uad.js
```

The package ships `dist/uad.js` (ESM), `dist/uad.umd.cjs` (CommonJS) and
`dist/uad.iife.js` (plain browser script, exposes `window.UadJS`). The XML
parser is bundled, so the built files need no other packages.

Do not add `fast-xml-parser` to the host project. It is already inside the
build.

## Use the public functions

```js
import {
  parseUad,
  composeUad,
  convertUad,
  detectUadFormat,
  detectUadForm
} from 'uad.js';
```

### Parse

```js
const { sourceFormat, formType, data, attachments, report } = parseUad(xml, {
  debug: false
});
```

`data` is the canonical `Uad36Record`. Keep it as plain JSON. Do not read XML in
application code.

### Compose

```js
const { xml, report } = composeUad(data, {
  target: '2.6',              // '2.6' | '3.6'
  formType: '1004',           // optional, 2.6 target only
  attachments,                // pass back what parseUad returned
  spilloverToAddendum: true,  // default
  debug: false
});
```

### Convert in one call

```js
const { xml, data, attachments, report } = convertUad(xml, { target: '3.6' });
```

### Detect

```js
detectUadFormat(xml); // '3.6' | '3.5'..'3.0' | '2.6' | 'custom' | 'unknown'
detectUadForm(data);  // '1004' | '1073' | '1025' | '1004C' | '1004MC' | '1004D'
```

## Keep the report

Every call returns a `TranslationReport`:

```js
{
  sourceFormat, targetFormat, formType,
  dropped: [{ sourcePath, reason, valuePreview }],
  combined: [{ sourcePaths, targetPath, strategy, note }],
  missing: [{ targetPath, severity }],
  notes: [],
  message: 'Converted UAD 3.6 -> UAD 2.6 (1004): 0 dropped, 5 combined/spilled to addendum, 0 missing.'
}
```

- Log `report.message`, or show it in the UI.
- Do not hide `dropped`, `combined` or `missing`.
- `combined` means the value moved to the addendum. It is not lost.
- `missing` uses model paths such as `subject.address.street`, not XML paths.

## Rules for integration

1. **One model.** Parse to `Uad36Record`, edit the record, compose from the
   record. Never build a second 2.6 ↔ 3.6 converter.
2. **No compliance layer.** Do not add Appendix H, UCDP or EAD checks.
3. **No silent loss.** If your code discards a model field, report it.
4. **Attachments stay opaque.** Base64 payloads live in `attachments[]` and are
   never decoded. Pass them back to `composeUad`.
5. **Spillover is the default.** Set `spilloverToAddendum: false` only when the
   caller wants unmappable fields reported as `dropped`.
6. **Unsupported formats throw.** `parseUad` rejects unknown XML and
   `composeUad` rejects 2.6 forms such as 2055 or 1075. Catch the error and
   show it. Do not relabel the form.
7. **Worker safe.** The source uses no `DOMParser`, `window`, `document`, `fs`,
   `path` or `Buffer`. Keep it that way if you vendor the source.

## Install recipes

Bundler (Vite, Next.js, webpack, esbuild):

```js
import { convertUad } from 'uad.js';
```

Plain HTML:

```html
<script src="https://cdn.jsdelivr.net/gh/Spuds0588/UAD.js@main/dist/uad.iife.js"></script>
<script>
  const { xml, report } = UadJS.convertUad(xmlString, { target: '2.6' });
</script>
```

Browser ES module:

```html
<script type="module">
  import { parseUad } from 'https://cdn.jsdelivr.net/gh/Spuds0588/UAD.js@main/dist/uad.js';
</script>
```

Web Worker:

```js
import { convertUad } from 'uad.js';

self.onmessage = (event) => {
  const { xml, report } = convertUad(event.data.xml, { target: '3.6' });
  self.postMessage({ xml, report });
};
```

Node.js ESM uses the same `import`. CommonJS uses
`const { convertUad } = require('uad.js');`.

## Test the integration

Use a synthetic file, or start from a sample in `fixtures/synthetic/`. Check
both directions when your app supports both:

```js
const parsed = parseUad(syntheticXml);
const out = composeUad(parsed.data, { target: '2.6', attachments: parsed.attachments });
const again = parseUad(out.xml);
assert.equal(again.data.subject.address.street, parsed.data.subject.address.street);
```

Do not commit real appraisal files, vendor samples or MISMO schemas.

## Report a bug or a missing field

If a file fails to parse, a field lands in the wrong place, or a mapping is
missing, open an issue:

<https://github.com/Spuds0588/UAD.js/issues>

Include:

- the version or commit you used;
- the call you made and the exact error or report message;
- the smallest synthetic XML snippet that reproduces the problem;
- what you expected instead.

**Remove or replace all personal data (PII) before you post.** This includes
names, addresses, parcel IDs, loan numbers, appraiser license IDs, signatures,
email addresses and file IDs. Replace them with values such as `Jane Example`,
`123 Example St`, `SYN-0001` or `000000`.

You can build a safe copy of a local file with the anonymizer:

```bash
node scripts/anonymize.mjs fixtures/private/vendor.xml
```

It writes a synthetic copy to `fixtures/private/anonymized/`. Read the result
before you paste it. Never attach a real appraisal, and never include MISMO
schemas or GSE appendix files.

## Where to read more

- The site documentation: <https://spuds0588.github.io/UAD.js/docs/>
- `README.md`: public functions, model and mapping coverage.
- `AGENTS.md`: engineering rules for changes to the library.
- `docs/legacy-forminfo.md`: why the legacy a la mode `FORMINFO` format is out
  of scope.
