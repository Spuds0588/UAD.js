#!/usr/bin/env node
/**
 * Anonymize a UAD XML file for local testing.
 *
 * Usage:
 *   node scripts/anonymize.mjs <input.xml> [output.xml]
 *
 * The default output goes to `fixtures/private/anonymized/`, which is
 * gitignored. The script replaces names, addresses, parcel IDs, license IDs
 * and file IDs with deterministic synthetic values. It never uploads anything.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { buildXml, parseXml } from '../src/xml/codec.js';

const TEXT_FIELDS = {
  FullName: (n) => `Synthetic Person ${n}`,
  FirstName: () => 'Synthetic',
  LastName: (n) => `Person${n}`,
  AddressLineText: (n) => `${n} Example St`,
  PropertyStreetAddress: (n) => `${n} Example St`,
  PropertyStreetAddress2: () => 'Exampleville, VA 00000',
  USPAPReportDescription: () => '1 Example St, Exampleville, VA 00000',
  CityName: () => 'Exampleville',
  CountyName: () => 'Example',
  PostalCode: () => '00000',
  StateCode: () => 'VA',
  ParcelIdentifier: () => '000-00-000',
  LicenseIdentifier: (n) => `XX-${String(n).padStart(6, '0')}`,
  AppraiserAdditionalFileIdentifier: () => 'SYN-0000',
  AppraiserFileIdentifier: () => 'SYN-0000',
  ObjectURL: () => 'synthetic-document.pdf'
};

const ATTR_FIELDS = {
  _UnparsedName: (n) => `Synthetic Lender ${n}`,
  _Name: (n) => `Synthetic Person ${n}`,
  GSEBorrowerName: (n) => `Synthetic Borrower ${n}`,
  AppraiserCompanyName: () => 'Synthetic Appraisal Co',
  _StreetAddress: (n) => `${n} Example St`,
  _StreetAddress2: () => 'Unit 1',
  PropertyStreetAddress: (n) => `${n} Example St`,
  PropertyStreetAddress2: () => 'Exampleville, VA 00000',
  USPAPReportDescription: () => '1 Example St, Exampleville, VA 00000',
  _City: () => 'Exampleville',
  _County: () => 'Example',
  _PostalCode: () => '00000',
  _State: () => 'VA',
  GSEAssessorsParcelIdentifier: () => '000-00-000',
  _Identifier: (n) => `XX-${String(n).padStart(6, '0')}`,
  AppraisalFormsUnparsedAddress: () => '1 Example St, Exampleville, VA 00000'
};

function anonymize(node, counters) {
  let changes = 0;
  if (node.text && TEXT_FIELDS[node.name]) {
    counters[node.name] = (counters[node.name] || 0) + 1;
    node.text = TEXT_FIELDS[node.name](counters[node.name]);
    changes += 1;
  }
  for (const [name, value] of Object.entries(node.attrs || {})) {
    if (ATTR_FIELDS[name]) {
      counters[name] = (counters[name] || 0) + 1;
      node.attrs[name] = ATTR_FIELDS[name](counters[name]);
      changes += 1;
    } else if (value && /^https?:\/\//.test(value)) {
      node.attrs[name] = 'https://example.invalid/document';
      changes += 1;
    }
  }
  for (const child of node.children || []) changes += anonymize(child, counters);
  return changes;
}

const input = process.argv[2];
if (!input) {
  console.error('Usage: node scripts/anonymize.mjs <input.xml> [output.xml]');
  process.exit(1);
}

const output = process.argv[3] || join('fixtures', 'private', 'anonymized', basename(input));
const xml = readFileSync(input, 'utf8');
const { root } = parseXml(xml);
const changes = anonymize(root, {});
mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, buildXml(root), 'utf8');
console.log(`Anonymized ${changes} value(s) -> ${output}`);
