# Real-file corpus

The public test suite uses synthetic fixtures only. The real-file corpus is a
separate, local, gitignored check. It downloads public UAD and MISMO appraisal
XML from independent sources, runs every file through parse and same-format
round trip, and reports pass, unsupported and fail.

The corpus is not committed. `scripts/real-corpus.json` records the source
URLs, format versions and what each source exercises. `scripts/fetch-real-corpus.mjs`
downloads the files. `scripts/run-real-corpus.mjs` runs them.

```bash
npm run corpus
```

The default output is `fixtures/private/real-corpus/`. Set `UAD_CORPUS_DIR` to
use another folder. The fetch needs `unzip` on the PATH.

## Sources

| Source | URL | Format | Files | What it exercises |
| --- | --- | --- | --- | --- |
| GSE Appendix D-1, D-2, D-3 | `https://sf.freddiemac.com/docs/zip/requirements/appendix-d-1-urar-sample-scenarios-and-xml-files.zip`, `.../appendix-d-2-restricted-appraisal-update-report-sample-scenario-and-xml-file.zip`, `.../appendix-d-3-completion-report-sample-scenarios-and-xml-files.zip` | UAD 3.6 | 15 XML | URAR, condo, manufactured home, 2- to 4-unit, update and completion reports; the full UAD 3.6 data set. |
| 247apps/UADMismoXML | `https://raw.githubusercontent.com/247apps/UADMismoXML/main/src/Appraisal/Two-Four-units_v1.1.xml`, `.../Two-Four-units_v1.xml`, `.../xml_v3.4_2019.xml` | UAD 2.6 and MISMO 3.4 | 3 XML | UAD 2.6 2- to 4-unit URAR files and a MISMO 3.4 loan-application sample. |
| SFREP UAD 3.6 SF1 | `https://downloads.sfrep.com/resources/UAD_3.6_SF1.zip` | UAD 3.6 | 1 XML | A vendor UAD 3.6 URAR with a `DOCUMENT_SETS` wrapper, nested `IMPROVEMENTS`, `CAR_STORAGES`, acre lot sizes, market inventories and room lists. |
| MISMO VA Form 26-1805 | `https://github.com/GitMISMO/work-products/releases/download/va-documents-to-data-va-form-26-1805/mismo-va-form-26-1805-schema-extension-sample-file-12-07-26-cr.zip` | MISMO 3.6 extension | 1 XML | A MISMO 3.6 VA appraisal request form. It parses and round-trips as a generic 3.6 document; it is not a UAD URAR. |

## Expected result

The public corpus has 20 files: 19 pass, 1 unsupported, 0 fail.

The GSE update and completion reports now pass. The 3.6 adapter writes
`ValuationUpdate` and `ValuationCompletion` and keeps the update and
completion blocks. The completion report defects from multiple
`PROPERTY_DEFECT` blocks go into one primary structure.

The one unsupported file is documented, not skipped:

- `xml_v3.4_2019.xml` — MISMO 3.4 loan-application sample. The v1 adapter covers UAD 2.6 and 3.6.

The MISMO VA Form 26-1805 file passes parse and round trip, but it is not a
UAD URAR. It is out of scope for UAD field semantics.

## Local-only extras

The local testbed also has files that have no public URL or are not UAD/MISMO.
They are not part of the reproducible corpus:

- `output46207.xml` — a la mode UAD 2.6 vendor sample. No public URL was found.
- `output40160.xml`, `output62804.xml`, `output72757.xml` — legacy a la mode
  `FORMINFO` files. They are not UAD or MISMO. See `docs/legacy-forminfo.md`
  for the research and the recommendation.
- `anonymized/SF1_Appraisal_v1.4.xml` — an anonymized copy of a GSE sample.

## License

The files are downloaded at run time and are not distributed with this
repository. The GSE files are public sample files. The 247apps repository is
GPL-3.0. The SFREP file is a public vendor sample. The MISMO archive includes
its own `_READ ME.txt`; keep that notice with any copy.
