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
const XML_33 = readFixture('uad33-1025-basic.xml');
const XML_35 = readFixture('uad35-1004c-basic.xml');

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

test('a MISMO 3.3 small income property response keeps its units and rents', () => {
  assert.equal(detectUadFormat(XML_33), '3.3');
  const parsed = parseUad(XML_33, QUIET);

  assert.equal(parsed.sourceFormat, '3.3');
  assert.equal(parsed.data.subject.unitCount, 3);
  assert.deepEqual(parsed.data.subject.rentSchedule, [
    { unit: 'Unit A', monthlyRent: 1850, leaseTerm: '12 months' },
    { unit: 'Unit B', monthlyRent: 1750, leaseTerm: '12 months' },
    { unit: 'Unit C', monthlyRent: 1650, leaseTerm: '12 months' }
  ]);
  assert.equal(parsed.data.assignment.contract.salePrice, 615000);
  assert.equal(parsed.data.site.areaSqFt, 6000);
  assert.equal(parsed.data.improvements.structures[0].yearBuilt, 1974);
  assert.equal(parsed.data.improvements.structures[0].glaSqFt, 2400);
  assert.equal(parsed.data.improvements.structures[0].conditionRating, 'C4');
  assert.equal(parsed.data.improvements.structures[0].defects[0].costToRepair, 8500);
  assert.equal(parsed.data.salesComparison.comparables[1].adjustedSalePrice, 616000);
  assert.equal(parsed.data.reconciliation.indicatedValue, 612000);
  assert.equal(parsed.data.metadata.effectiveDate, '2026-02-05');

  const up = convertUad(XML_33, { target: '3.6', ...QUIET });
  assert.equal(up.report.dropped.length, 0);
  const again = parseUad(up.xml, QUIET);
  assert.equal(again.data.subject.unitCount, 3);
  assert.deepEqual(again.data.subject.rentSchedule, parsed.data.subject.rentSchedule);
  assert.equal(again.data.reconciliation.indicatedValue, 612000);

  // A three-unit source selects UAD 2.6 Form 1025, including its rent schedule.
  const down = convertUad(XML_33, { target: '2.6', ...QUIET });
  assert.equal(down.report.formType, '1025');
  assert.match(down.xml, /AppraisalFormType="FNM1025"/);
  assert.match(down.xml, /_UnitCount="3"/);
  assert.match(down.xml, /_MonthlyRentAmount="1850"/);

  const back = parseUad(down.xml, QUIET);
  assert.equal(back.formType, '1025');
  assert.equal(back.data.subject.unitCount, 3);
  assert.deepEqual(back.data.subject.rentSchedule, parsed.data.subject.rentSchedule);
});

test('a MISMO 3.5 manufactured-home response converts to Form 1004C', () => {
  assert.equal(detectUadFormat(XML_35), '3.5');
  const parsed = parseUad(XML_35, QUIET);

  assert.equal(parsed.sourceFormat, '3.5');
  assert.equal(parsed.data.subject.propertyType, 'ManufacturedHome');
  assert.deepEqual(parsed.data.subject.manufactured, {
    hudTag: 'HUD-VA-350033',
    serialNumber: 'SN-350033',
    titleNumber: 'VA-350033',
    foundationType: 'Permanent'
  });
  // 0.25 acres is written as square feet in the model.
  assert.equal(parsed.data.site.areaSqFt, 10890);
  assert.equal(parsed.data.improvements.structures[0].glaSqFt, 1456);
  assert.equal(parsed.data.improvements.structures[0].conditionRating, 'C2');
  assert.equal(parsed.data.improvements.structures[0].qualityRating, 'Q3');
  assert.equal(parsed.data.reconciliation.indicatedValue, 158000);
  assert.equal(parsed.data.metadata.effectiveDate, '2026-04-02');

  const up = convertUad(XML_35, { target: '3.6', ...QUIET });
  assert.equal(up.report.dropped.length, 0);
  assert.match(up.xml, /PriorSaleCommentDescription/);
  const again = parseUad(up.xml, QUIET);
  assert.deepEqual(again.data.subject.manufactured, parsed.data.subject.manufactured);
  assert.equal(again.data.subject.propertyType, 'ManufacturedHome');
  assert.equal(again.data.reconciliation.indicatedValue, 158000);

  // A manufactured home selects UAD 2.6 Form 1004C and keeps its HUD data.
  const down = convertUad(XML_35, { target: '2.6', ...QUIET });
  assert.equal(down.report.formType, '1004C');
  assert.match(down.xml, /AppraisalFormType="FNM1004C"/);
  assert.match(down.xml, /_HUDTagIdentifier="HUD-VA-350033"/);

  const back = parseUad(down.xml, QUIET);
  assert.equal(back.formType, '1004C');
  assert.deepEqual(back.data.subject.manufactured, parsed.data.subject.manufactured);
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
