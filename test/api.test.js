/**
 * Public API contract tests.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  composeUad,
  createReport,
  createUad36Record,
  detectUadFormat,
  finalizeReport,
  parseUad,
  uad36Defaults
} from '../src/index.js';
import { createComparable } from '../src/model/uad36.js';

test('createUad36Record returns independent deep defaults', () => {
  const first = createUad36Record();
  const second = createUad36Record();
  first.subject.address.city = 'Changed';
  first.improvements.structures.push({ structureType: 'ADU' });

  assert.equal(second.subject.address.city, '');
  assert.equal(second.improvements.structures.length, 0);
  assert.deepEqual(uad36Defaults().metadata.formType, 'URAR');
  assert.equal(second.subject.propertyType, '');
  assert.equal(second.subject.condo.hoaDues, null);
  assert.equal(second.subject.manufactured.hudTag, '');
  assert.deepEqual(second.subject.rentSchedule, []);
  assert.equal(second.neighborhood.marketTrend.months, null);
});

test('createUad36Record merges partial input over the defaults', () => {
  const record = createUad36Record({
    metadata: { formType: '1004' },
    subject: { address: { city: 'Exampleville' } }
  });
  assert.equal(record.metadata.formType, '1004');
  assert.equal(record.metadata.sourceFormat, '3.6');
  assert.equal(record.subject.address.city, 'Exampleville');
  assert.equal(record.reconciliation.indicatedValue, null);
  assert.equal(record.subject.condo.projectName, '');
  assert.equal(record.neighborhood.marketTrend.supplyMonths, null);
});

test('createComparable returns the primary grid columns', () => {
  const comp = createComparable({ index: 1, salePrice: 450000, view: 'Neutral' });
  assert.equal(comp.index, 1);
  assert.equal(comp.salePrice, 450000);
  assert.equal(comp.view, 'Neutral');
  assert.equal(comp.saleType, '');
  assert.equal(comp.dataSource, '');
  assert.equal(comp.verificationSource, '');
  assert.equal(comp.bedrooms, null);
  assert.equal(comp.bathrooms, null);
  assert.equal(comp.yearBuilt, null);
  assert.equal(comp.lotSizeSqFt, null);
  assert.equal(comp.garageSpaces, null);
  assert.equal(comp.basementFinishedSqFt, null);
  assert.equal(comp.location, '');
  assert.deepEqual(comp.address, { street: '', city: '', state: '', zip: '' });
});

test('report messages follow the documented format', () => {
  const report = createReport({ sourceFormat: '3.6', targetFormat: '2.6', formType: '1004' });
  report.dropped.push({ sourcePath: 'a', reason: 'b', valuePreview: 'c' });
  report.combined.push({ sourcePaths: ['x'], targetPath: 'y', strategy: 'addendum', note: '' });
  report.missing.push({ targetPath: 'z', severity: 'warn' });
  finalizeReport(report);

  assert.equal(
    report.message,
    'Converted UAD 3.6 -> UAD 2.6 (1004): 1 dropped, 1 combined/spilled to addendum, 1 missing.'
  );
});

test('detectUadFormat reports custom MISMO revisions as custom', () => {
  const xml = '<MESSAGE MISMOReferenceModelIdentifier="3.4.0321"><X/></MESSAGE>';
  assert.equal(detectUadFormat(xml), 'custom');
  assert.equal(detectUadFormat(''), 'unknown');
  assert.equal(detectUadFormat(null), 'unknown');
});

test('unsupported input fails loudly', () => {
  assert.throws(() => parseUad('<note>hello</note>'), /unsupported or unknown UAD format/);
  assert.throws(() => parseUad(''), /unsupported or unknown UAD format/);
  assert.throws(() => composeUad(createUad36Record(), { target: '9.9' }), /unsupported target format/);
  assert.throws(
    () => composeUad(createUad36Record({ metadata: { formType: '9999' } }), { target: '2.6' }),
    /unsupported UAD 2\.6 form/
  );
});

test('a blank record composes with missing-field telemetry', () => {
  const { xml, report } = composeUad(createUad36Record(), { target: '3.6', silent: true });
  assert.match(xml, /MISMOReferenceModelIdentifier="3\.6\.0366"/);
  assert.ok(report.missing.some((entry) => entry.targetPath === 'subject.address.street'));
  assert.ok(report.missing.some((entry) => entry.targetPath === 'reconciliation.indicatedValue'));
  assert.ok(report.missing.some((entry) => entry.severity === 'error'));
});
