/**
 * Addendum spillover and data-loss telemetry tests.
 * Run with: npm test
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { convertUad, parseUad } from '../src/index.js';
import { formatSpilloverText, isExcludedSpill } from '../src/utils/spillover.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const XML_36 = readFileSync(join(HERE, '..', 'fixtures', 'synthetic', 'uad36-urar-basic.xml'), 'utf8');
const XML_26 = readFileSync(join(HERE, '..', 'fixtures', 'synthetic', 'uad26-1004-basic.xml'), 'utf8');
const QUIET = { silent: true };

function addendumComment(xml) {
  const m = /<PROPERTY_ANALYSIS [^>]*_Comment="([^"]*)"/.exec(xml);
  return m ? m[1] : '';
}

test('3.6-only structures, defects and commentary spill into the 1004 addendum', () => {
  const { xml, report } = convertUad(XML_36, { target: '2.6', ...QUIET });
  const comment = addendumComment(xml);

  assert.match(comment, /Structure Type: ADU/, 'ADU has no 2.6 data point and must spill');
  assert.match(comment, /Missing shingles on rear slope\./, 'defects must spill');
  assert.match(comment, /accessory dwelling unit contributes to value/, '3.6 commentary must spill');
  assert.ok(report.combined.length >= 3, 'each spill group is reported');
  assert.ok(
    report.combined.every((entry) => entry.targetPath === 'PROPERTY/PROPERTY_ANALYSIS@_Comment'),
    'spill target is the Additional Features comment'
  );
  assert.equal(report.dropped.length, 0, 'nothing is dropped while spillover is on');
  assert.match(report.message, /spilled to addendum/);
});

test('spillover can be disabled, and then losses are reported', () => {
  const { xml, report } = convertUad(XML_36, { target: '2.6', spilloverToAddendum: false, ...QUIET });

  assert.equal(addendumComment(xml), '', 'no addendum comment when spillover is disabled');
  assert.equal(report.combined.length, 0);
  assert.ok(report.dropped.length > 0, 'dropped fields are recorded');
  assert.ok(
    report.dropped.some((entry) => entry.reason.includes('spillover disabled')),
    'drop reason names the disabled spillover'
  );
});

test('attachments, xlink and oversized values never reach the addendum', () => {
  assert.equal(isExcludedSpill('unmappedFields[0].value', '@@UADJS_B64_0@@'), true);
  assert.equal(isExcludedSpill('xlink:label', 'PROPERTY_SALESCOMP1'), true);
  assert.equal(isExcludedSpill('subject.mismoversionid', '3.6.0366'), true);
  assert.equal(isExcludedSpill('site.feature', 'x'.repeat(2500)), true);
  assert.equal(isExcludedSpill('site.feature', ''), true);
  assert.equal(isExcludedSpill('site.feature', 'Rolling topography'), false);

  const text = formatSpilloverText([
    { path: 'improvements.structures[1].structureType', value: 'ADU' },
    { path: 'unmappedFields[0].value', value: '@@UADJS_B64_0@@' },
    { path: 'xlink.label', value: 'PROPERTY_SALESCOMP1' }
  ]);
  assert.equal(text, 'Structure Type: ADU');
});

test('base64 payloads from a 3.6 file are not spilled as text', () => {
  const payload = Buffer.from('image-bytes-'.repeat(80)).toString('base64');
  const withImage = XML_36.replace(
    '<PROPERTY_USE_SUMMARY>',
    `<EMBEDDED_IMAGE><ImageData>${payload}</ImageData></EMBEDDED_IMAGE><PROPERTY_USE_SUMMARY>`
  );

  const parsed = parseUad(withImage, QUIET);
  const { xml } = convertUad(withImage, { target: '2.6', ...QUIET });
  const comment = addendumComment(xml);

  assert.equal(parsed.attachments.length, 1);
  assert.ok(!comment.includes(payload), 'base64 payload must not land in the addendum');
  assert.ok(!comment.includes('@@UADJS_B64_'), 'placeholder tokens must not land in the addendum');
  assert.ok(xml.includes(payload), 'attachment is rehydrated into the output XML');
});

test('2.6 addendum text survives a 2.6 -> 2.6 compose', () => {
  const { xml } = convertUad(XML_26, { target: '2.6', ...QUIET });
  assert.match(addendumComment(xml), /See addendum for solar lease details\./);
});

test('2.6 embedded documents are reported when 3.6 cannot embed them', () => {
  const payload = Buffer.from('pdf-bytes-'.repeat(80)).toString('base64');
  const withPdf = XML_26.replace(
    '</REPORT>',
    `<EMBEDDED_FILE><DOCUMENT MIMETypeIdentifier="application/pdf">${payload}</DOCUMENT></EMBEDDED_FILE></REPORT>`
  );

  const parsed = parseUad(withPdf, QUIET);
  assert.equal(parsed.attachments.length, 1);

  const { xml, report } = convertUad(withPdf, { target: '3.6', ...QUIET });
  assert.ok(!xml.includes(payload), '3.6 output does not embed the document');
  assert.ok(
    report.notes.some((note) => /not embedded in the 3\.6 output/.test(note)),
    'the attachment limitation is reported, not hidden'
  );
  assert.equal(report.dropped.length, 0);
});
