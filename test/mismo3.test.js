/**
 * MISMO 3.0-3.5 appraisal responses.
 *
 * The older 3.x appraisal packet keeps PROPERTIES and VALUATION_REPORT
 * directly under VALUATION_RESPONSE. It must parse into the same canonical
 * model and convert to UAD 3.6 and UAD 2.6 without losing a field.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { composeUad, convertUad, detectUadFormat, parseUad } from '../src/index.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const readFixture = (name) => readFileSync(join(HERE, '..', 'fixtures', 'synthetic', name), 'utf8');
const QUIET = { silent: true };
const XML = readFixture('uad34-urar-basic.xml');

test('a MISMO 3.4 appraisal response is detected and parsed', () => {
  assert.equal(detectUadFormat(XML), '3.4');
  const parsed = parseUad(XML, QUIET);

  assert.equal(parsed.sourceFormat, '3.4');
  assert.equal(parsed.report.sourceFormat, '3.4');
  assert.match(parsed.report.message, /^Parsed UAD 3\.4/);

  assert.equal(parsed.data.subject.address.street, '123 Synthetic Way');
  assert.equal(parsed.data.assignment.contract.salePrice, 485000);
  assert.equal(parsed.data.assignment.lenderName, 'Synthetic Lender LLC');
  assert.equal(parsed.data.assignment.appraiser.name, 'Dana Appraiser');
  assert.equal(parsed.data.assignment.appraiser.licenseId, 'CR-340011');
  assert.equal(parsed.data.site.areaSqFt, 8712);
  assert.equal(parsed.data.site.zoningCode, 'R1-6');

  const structure = parsed.data.improvements.structures[0];
  assert.equal(structure.yearBuilt, 1998);
  assert.equal(structure.glaSqFt, 1842);
  assert.equal(structure.totalRooms, 8);
  assert.equal(structure.bedrooms, 4);
  // 3.4 writes "2.1" for two full and one half bath; the model stores 2.5.
  assert.equal(structure.bathrooms, 2.5);
  assert.equal(structure.conditionRating, 'C3');
  assert.equal(structure.qualityRating, 'Q3');
  assert.equal(parsed.data.improvements.overallCondition, 'C3');
  assert.equal(parsed.data.improvements.overallQuality, 'Q3');
  assert.deepEqual(structure.defects, [
    { component: '', severity: 'Cosmetic', description: 'Replace water heater', costToRepair: 1200 }
  ]);

  const comparable = parsed.data.salesComparison.comparables[0];
  assert.equal(comparable.address.street, '11 Example Ct');
  assert.equal(comparable.salePrice, 472500);
  assert.equal(comparable.saleDate, '2025-11-14');
  assert.equal(comparable.glaSqFt, 1750);
  assert.equal(comparable.bedrooms, 3);
  assert.equal(comparable.bathrooms, 2);
  assert.equal(comparable.adjustedSalePrice, 482000);
  assert.equal(comparable.netAdjustment, 9500);

  assert.equal(parsed.data.reconciliation.indicatedValue, 491000);
  assert.equal(parsed.data.reconciliation.salesComparisonValue, 491000);
  assert.equal(parsed.data.reconciliation.finalComments, 'Market value is well supported.');
  assert.equal(parsed.data.metadata.effectiveDate, '2026-03-10');

  const legacyOnly = parsed.data.unmappedFields.find((field) =>
    field.path.endsWith('PropertyConditionDescription')
  );
  assert.ok(legacyOnly, 'the 3.4-only field is captured');
  assert.equal(legacyOnly.value, 'Well maintained.');
  assert.equal(legacyOnly.format, '3.4');
});

test('MISMO 3.0 and 3.5 appraisal responses keep their exact version', () => {
  const v30 = XML.replace('3.4.032420160128', '3.0.0');
  const v35 = XML.replace('3.4.032420160128', '3.5.0');
  assert.equal(detectUadFormat(v30), '3.0');
  assert.equal(detectUadFormat(v35), '3.5');
  assert.equal(parseUad(v30, QUIET).sourceFormat, '3.0');
  assert.equal(parseUad(v35, QUIET).sourceFormat, '3.5');
});

test('a MISMO 3.4 response converts to UAD 3.6 and keeps the values', () => {
  const parsed = parseUad(XML, QUIET);
  const out = composeUad(parsed.data, { target: '3.6', attachments: parsed.attachments, ...QUIET });

  assert.equal(out.report.sourceFormat, '3.4');
  assert.equal(out.report.targetFormat, '3.6');
  assert.match(out.xml, /MISMOReferenceModelIdentifier="3\.6\.0366"/);
  assert.match(out.xml, /PropertyConditionDescription/);

  const again = parseUad(out.xml, QUIET);
  assert.equal(again.sourceFormat, '3.6');
  assert.equal(again.data.subject.address.street, '123 Synthetic Way');
  assert.equal(again.data.improvements.structures[0].bathrooms, 2.5);
  assert.equal(again.data.improvements.structures[0].conditionRating, 'C3');
  assert.equal(again.data.salesComparison.comparables[0].adjustedSalePrice, 482000);
  assert.equal(again.data.reconciliation.indicatedValue, 491000);
});

test('a MISMO 3.4 response converts to UAD 2.6 Form 1004', () => {
  const out = convertUad(XML, { target: '2.6', ...QUIET });
  assert.equal(out.report.sourceFormat, '3.4');
  assert.equal(out.report.targetFormat, '2.6');
  assert.match(out.xml, /<VALUATION_RESPONSE/);
  assert.match(out.xml, /AppraisalFormType="FNM1004"/);

  const again = parseUad(out.xml, QUIET);
  assert.equal(again.data.subject.address.street, '123 Synthetic Way');
  assert.equal(again.data.reconciliation.indicatedValue, 491000);
  assert.equal(again.data.improvements.structures[0].glaSqFt, 1842);
});

test('a nested VALUATION_ANALYSES block does not replace the response base', () => {
  const withAnalyses = XML.replace(
    '<VALUATION_REPORT>',
    '<VALUATION_REPORT><VALUATION_ANALYSES><VALUATION_ANALYSIS><PriorSaleCommentDescription>Prior sale in 2019.</PriorSaleCommentDescription></VALUATION_ANALYSIS></VALUATION_ANALYSES>'
  );
  const parsed = parseUad(withAnalyses, QUIET);
  assert.equal(parsed.sourceFormat, '3.4');
  assert.equal(parsed.data.subject.address.street, '123 Synthetic Way');
  assert.equal(parsed.data.reconciliation.indicatedValue, 491000);
  assert.ok(
    parsed.data.unmappedFields.some((field) => field.path.endsWith('PriorSaleCommentDescription'))
  );
});

test('3.3 reconciliation and effective-date paths fall back correctly', () => {
  const detailOnly = XML.replace(/<VALUATION_RECONCILIATION_SUMMARIES>[\s\S]*?<\/VALUATION_RECONCILIATION_SUMMARIES>/, '')
    .replace(
      '<VALUATION_RECONCILIATION_DETAIL>',
      '<VALUATION_RECONCILIATION_DETAIL><OpinionOfValueAmount>491000</OpinionOfValueAmount>'
    )
    .replace(
      '<AppraiserFileIdentifier>SYN-34-0001</AppraiserFileIdentifier>',
      '<AppraiserFileIdentifier>SYN-34-0001</AppraiserFileIdentifier><AppraisalReportEffectiveDate>2026-03-10</AppraisalReportEffectiveDate>'
    );
  const parsed = parseUad(detailOnly, QUIET);
  assert.equal(parsed.data.reconciliation.indicatedValue, 491000);
  assert.equal(parsed.data.metadata.effectiveDate, '2026-03-10');
});

test('a MISMO 3.x message without an appraisal response stays unsupported', () => {
  const loanApplication = XML.replace(/<VALUATION_RESPONSE>[\s\S]*<\/VALUATION_RESPONSE>/, '');
  assert.equal(detectUadFormat(loanApplication), 'custom');
  assert.throws(() => parseUad(loanApplication, QUIET), /unsupported or unknown UAD format/);
});
