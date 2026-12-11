/**
 * Parse / compose / convert round-trip tests on the synthetic fixtures.
 * Run with: npm test
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { composeUad, convertUad, detectUadFormat, parseUad } from '../src/index.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const readFixture = (name) => readFileSync(join(HERE, '..', 'fixtures', 'synthetic', name), 'utf8');
const XML_36 = readFixture('uad36-urar-basic.xml');
const XML_36_EXPANDED = readFixture('uad36-urar-expanded.xml');
const XML_26 = readFixture('uad26-1004-basic.xml');
const QUIET = { silent: true };

test('detects both supported formats', () => {
  assert.equal(detectUadFormat(XML_36), '3.6');
  assert.equal(detectUadFormat(XML_26), '2.6');
  assert.equal(detectUadFormat('<not-uad/>'), 'unknown');
});

test('parses a UAD 3.6 URAR into the canonical record', () => {
  const parsed = parseUad(XML_36, QUIET);
  const { data } = parsed;

  assert.equal(parsed.sourceFormat, '3.6');
  assert.equal(parsed.formType, 'URAR');
  assert.equal(data.metadata.effectiveDate, '2026-03-10');
  assert.equal(data.metadata.reportDate, '2026-03-20');
  assert.equal(data.metadata.appraisalId, 'SYN-URAR-0001');

  assert.equal(data.assignment.lenderName, 'Synthetic Lender LLC');
  assert.equal(data.assignment.appraiser.name, 'Dana Appraiser');
  assert.equal(data.assignment.appraiser.licenseId, 'CR-000111');
  assert.equal(data.assignment.appraiser.state, 'VA');
  assert.equal(data.assignment.contract.salePrice, 485000);
  assert.equal(data.assignment.contract.isArmLength, true);

  assert.deepEqual(data.subject.address, {
    street: '123 Synthetic Way',
    unit: '',
    city: 'Exampleville',
    state: 'VA',
    zip: '22000',
    county: 'Example'
  });
  assert.equal(data.subject.parcelId, '000-11-222');
  assert.equal(data.subject.legalDescription, 'Lot 4, Example Subdivision');
  assert.equal(data.site.areaSqFt, 8712);
  assert.equal(data.site.zoningCode, 'R1-6');
  assert.equal(data.neighborhood.name, 'Example Heights');
  assert.equal(data.neighborhood.builtUp, 'Over75');
  assert.equal(data.improvements.overallCondition, 'C3');
  assert.equal(data.improvements.overallQuality, 'Q3');

  assert.equal(data.improvements.structures.length, 2);
  assert.equal(data.improvements.structures[0].structureType, 'PrimaryDwelling');
  assert.equal(data.improvements.structures[0].glaSqFt, 1842);
  assert.equal(data.improvements.structures[0].bedrooms, 4);
  assert.equal(data.improvements.structures[0].bathrooms, 2.5);
  assert.equal(data.improvements.structures[1].structureType, 'ADU');
  assert.equal(data.improvements.structures[1].glaSqFt, 640);
  assert.equal(data.improvements.structures[0].defects.length, 1);
  assert.equal(data.improvements.structures[0].defects[0].severity, 'Structural');

  assert.equal(data.salesComparison.comparables.length, 2);
  assert.equal(data.salesComparison.comparables[0].saleType, 'Sale');
  assert.equal(data.salesComparison.comparables[0].view, '');
  assert.equal(data.salesComparison.comparables[0].garageSpaces, null);
  assert.equal(data.salesComparison.comparables[0].salePrice, 472500);
  assert.equal(data.salesComparison.comparables[0].saleDate, '2026-01-15');
  assert.equal(data.salesComparison.comparables[0].netAdjustment, 9500);
  assert.equal(data.salesComparison.comparables[0].adjustedSalePrice, 482000);
  assert.equal(data.salesComparison.comparables[0].glaSqFt, 1750);
  assert.equal(data.salesComparison.comparables[0].condition, 'C3');
  assert.equal(data.salesComparison.comparables[0].quality, 'Q4');

  assert.equal(data.reconciliation.salesComparisonValue, 491000);
  assert.equal(data.reconciliation.costApproachValue, 470000);
  assert.equal(data.reconciliation.indicatedValue, 491000);
  assert.equal(data.reconciliation.finalComments, 'Greatest weight to Comparable 1.');
  assert.equal(data.addenda.length, 1);
  assert.match(data.addenda[0].text, /accessory dwelling unit/);

  // Unknown 3.6 fields are captured, not dropped.
  const unmappedPaths = data.unmappedFields.map((field) => field.path).join('\n');
  assert.match(unmappedPaths, /PROPERTY_USE_SUMMARY\/PropertyMixedUsageIndicator/);
  assert.match(unmappedPaths, /SITE_VIEWS\/SITE_VIEW\/ViewType/);
  assert.doesNotMatch(unmappedPaths, /SalesContractAmount/, 'mapped values are not reported as unmapped');
  assert.ok(data.unmappedFields.every((field) => field.format === '3.6'));
});

test('parse returns a summary message and the form type', () => {
  const parsed36 = parseUad(XML_36, QUIET);
  assert.equal(parsed36.report.formType, 'URAR');
  assert.match(parsed36.report.message, /^Parsed UAD 3\.6 \(URAR\): 2 structure\(s\), 2 comparable\(s\)/);

  const parsed26 = parseUad(XML_26, QUIET);
  assert.equal(parsed26.report.formType, '1004');
  assert.match(parsed26.report.message, /^Parsed UAD 2\.6 \(1004\): 1 structure\(s\), 2 comparable\(s\)/);
});

test('composes UAD 3.6 back from the record', () => {
  const parsed = parseUad(XML_36, QUIET);
  const { xml, report } = composeUad(parsed.data, { target: '3.6', ...QUIET });

  assert.match(xml, /^<\?xml version="1.0" encoding="UTF-8"\?>/);
  assert.match(xml, /MISMOReferenceModelIdentifier="3\.6\.0366"/);
  assert.match(xml, /<AddressLineText>123 Synthetic Way<\/AddressLineText>/);
  assert.match(xml, /<OpinionOfValueAmount>491000<\/OpinionOfValueAmount>/);
  assert.match(xml, /<AdjustedSalesPriceAmount>482000<\/AdjustedSalesPriceAmount>/);
  assert.match(xml, /<ValuationCommentText>The accessory dwelling unit contributes to value\.<\/ValuationCommentText>/);
  // Unmapped 3.6 fields are restored at their original paths.
  assert.match(xml, /<PropertyMixedUsageIndicator>false<\/PropertyMixedUsageIndicator>/);
  assert.match(xml, /<ViewType>Residential<\/ViewType>/);
  assert.equal(report.targetFormat, '3.6');
  assert.equal(report.dropped.length, 0);
});

test('3.6 -> 3.6 round trip keeps the model values', () => {
  const first = parseUad(XML_36, QUIET).data;
  const composed = composeUad(first, { target: '3.6', ...QUIET }).xml;
  const second = parseUad(composed, QUIET).data;

  assert.deepEqual(second.subject.address, first.subject.address);
  assert.deepEqual(second.improvements.structures, first.improvements.structures);
  assert.deepEqual(second.salesComparison.comparables, first.salesComparison.comparables);
  assert.equal(second.reconciliation.indicatedValue, first.reconciliation.indicatedValue);
  assert.equal(second.assignment.appraiser.licenseId, first.assignment.appraiser.licenseId);
  assert.deepEqual(second.addenda, first.addenda);
});

test('parses a UAD 2.6 Form 1004 into the canonical record', () => {
  const parsed = parseUad(XML_26, QUIET);
  const { data } = parsed;

  assert.equal(parsed.sourceFormat, '2.6');
  assert.equal(parsed.formType, '1004');
  assert.equal(data.metadata.appraisalId, 'SYN-1004-0001');
  assert.equal(data.metadata.effectiveDate, '2026-03-10');
  assert.equal(data.assignment.lenderName, 'Synthetic Lender LLC');
  assert.equal(data.assignment.borrowerNames[0], 'Sample Borrower');
  assert.equal(data.assignment.appraiser.name, 'Dana Appraiser');
  assert.equal(data.assignment.contract.salePrice, 485000);
  assert.equal(data.assignment.contract.isArmLength, true);

  assert.equal(data.subject.address.street, '123 Synthetic Way');
  assert.equal(data.subject.address.county, 'Example');
  assert.equal(data.subject.parcelId, '000-11-222');
  assert.equal(data.site.areaSqFt, 8712);
  assert.equal(data.site.zoningCompliance, 'Legal');
  assert.equal(data.neighborhood.builtUp, 'Over75');
  assert.equal(data.improvements.overallCondition, 'C3');
  assert.equal(data.improvements.structures[0].glaSqFt, 1842);
  assert.equal(data.improvements.structures[0].bathrooms, 2.5);

  assert.equal(data.salesComparison.comparables.length, 2);
  assert.equal(data.salesComparison.comparables[0].salePrice, 472500);
  assert.equal(data.salesComparison.comparables[0].saleDate, '2026-01');
  assert.equal(data.salesComparison.comparables[1].netAdjustment, -12000);

  assert.equal(data.reconciliation.salesComparisonValue, 491000);
  assert.equal(data.reconciliation.indicatedValue, 491000);
  assert.equal(data.addenda[0].title, 'AdditionalFeatures');
  assert.match(data.addenda[0].text, /solar lease/);
  assert.ok(data.unmappedFields.every((field) => field.format === '2.6'));
  const unmappedPaths26 = data.unmappedFields.map((field) => field.path).join('\n');
  assert.doesNotMatch(unmappedPaths26, /GrossLivingAreaSquareFeetCount/, 'mapped 2.6 attributes are not unmapped');
  assert.doesNotMatch(unmappedPaths26, /PropertySequenceIdentifier/);
  assert.match(unmappedPaths26, /_ConditionsComment/, 'unmapped 2.6 attributes are still captured');
});

test('composes UAD 2.6 back from the record', () => {
  const parsed = parseUad(XML_26, QUIET);
  const { xml, report } = composeUad(parsed.data, { target: '2.6', formType: '1004', ...QUIET });

  assert.match(xml, /^<\?xml version="1.0" encoding="UTF-8"\?>/);
  assert.match(xml, /<VALUATION_RESPONSE/);
  assert.match(xml, /AppraisalFormType="FNM1004"/);
  assert.match(xml, /_StreetAddress="123 Synthetic Way"/);
  assert.match(xml, /GrossLivingAreaSquareFeetCount="1842"/);
  assert.match(xml, /TotalBathroomCount="2\.1"/);
  assert.match(xml, /_BuiltupRangeType="Over75Percent"/);
  assert.match(xml, /GSEShortDateDescription="01\/26"/);
  assert.match(xml, /PropertyAppraisedValueAmount="491000"/);
  assert.match(xml, /_Comment="See addendum for solar lease details\."/);
  assert.equal(report.targetFormat, '2.6');
});

test('2.6 -> 3.6 conversion carries the mapped fields', () => {
  const { xml, report } = convertUad(XML_26, { target: '3.6', ...QUIET });

  assert.match(xml, /MISMOReferenceModelIdentifier="3\.6\.0366"/);
  assert.match(xml, /<AddressLineText>123 Synthetic Way<\/AddressLineText>/);
  assert.match(xml, /<SalesContractAmount>485000<\/SalesContractAmount>/);
  assert.match(xml, /<OpinionOfValueAmount>491000<\/OpinionOfValueAmount>/);
  assert.match(xml, /<SiteZoningClassificationIdentifier>R1-6<\/SiteZoningClassificationIdentifier>/);
  assert.match(xml, /<OwnershipTransferTransactionAmount>472500<\/OwnershipTransferTransactionAmount>/);
  assert.match(report.message, /^Converted UAD 2\.6 -> UAD 3\.6/);
});

test('3.6 -> 2.6 conversion carries the mapped fields', () => {
  const { xml, report } = convertUad(XML_36, { target: '2.6', ...QUIET });

  assert.match(xml, /<VALUATION_RESPONSE/);
  assert.match(xml, /_StreetAddress="123 Synthetic Way"/);
  assert.match(xml, /_Amount="485000"/);
  assert.match(xml, /_ArmsLengthIndicator="Y"/);
  assert.match(xml, /PropertySalesAmount="472500"/);
  assert.match(xml, /GSEOverallConditionType="C3"/);
  assert.match(xml, /PropertyAppraisedValueAmount="491000"/);
  assert.match(report.message, /^Converted UAD 3\.6 -> UAD 2\.6/);
});

test('base64 payloads are extracted and rehydrated untouched', () => {
  const payload = Buffer.from('media-bytes-'.repeat(60)).toString('base64');
  const withImage = XML_36.replace(
    '<PROPERTY_USE_SUMMARY>',
    `<EMBEDDED_IMAGE><ImageData>${payload}</ImageData></EMBEDDED_IMAGE><PROPERTY_USE_SUMMARY>`
  );

  const parsed = parseUad(withImage, QUIET);
  assert.equal(parsed.attachments.length, 1);
  assert.equal(parsed.attachments[0].base64, payload);
  assert.ok(!JSON.stringify(parsed.data).includes(payload), 'payload must not sit inside the model');

  const { xml } = composeUad(parsed.data, { target: '3.6', attachments: parsed.attachments, ...QUIET });
  assert.ok(xml.includes(payload), 'payload must be rehydrated into the output XML');
});

test('expanded 3.6 fixture round-trips the 0.2.0 fields', () => {
  const first = parseUad(XML_36_EXPANDED, QUIET);
  const data = first.data;

  assert.equal(data.subject.propertyType, 'ManufacturedHome');
  assert.equal(data.subject.unitCount, 2);
  assert.deepEqual(data.subject.condo, {
    projectName: 'Example Commons',
    hoaDues: 275,
    hoaPeriod: 'Monthly',
    unitsInProject: 48,
    projectPhase: 'Phase 2'
  });
  assert.deepEqual(data.subject.manufactured, {
    hudTag: 'HUD-VA-000123',
    serialNumber: 'SN-445566',
    titleNumber: 'VA-778899',
    foundationType: 'Permanent'
  });
  assert.deepEqual(data.subject.rentSchedule, [
    { unit: 'Unit A', monthlyRent: 1450, leaseTerm: '12 months' },
    { unit: 'Unit B', monthlyRent: 1250, leaseTerm: '12 months' }
  ]);

  const comp = data.salesComparison.comparables[0];
  assert.equal(comp.saleType, 'Sale');
  assert.equal(comp.bedrooms, 3);
  assert.equal(comp.bathrooms, 2.5);
  assert.equal(comp.yearBuilt, 2003);
  assert.equal(comp.lotSizeSqFt, 6000);
  assert.equal(comp.garageSpaces, 2);
  assert.equal(comp.basementFinishedSqFt, 400);
  assert.equal(comp.view, 'Residential');
  assert.equal(comp.location, 'Similar');

  const { xml } = composeUad(data, { target: '3.6', ...QUIET });
  const second = parseUad(xml, QUIET).data;

  assert.equal(second.subject.propertyType, 'ManufacturedHome');
  assert.equal(second.subject.unitCount, 2);
  assert.deepEqual(second.subject.condo, data.subject.condo);
  assert.deepEqual(second.subject.manufactured, data.subject.manufactured);
  assert.deepEqual(second.subject.rentSchedule, data.subject.rentSchedule);
  assert.deepEqual(second.salesComparison.comparables[0], data.salesComparison.comparables[0]);
});

test('expanded 3.6 fields spill only what a 1004 cannot hold', () => {
  // The fixture is a manufactured home, so name Form 1004 explicitly.
  const { xml, report } = convertUad(XML_36_EXPANDED, { target: '2.6', formType: '1004', ...QUIET });

  assert.equal(report.dropped.length, 0);
  const spill = report.combined.find((entry) => entry.note.includes('0.2.0 model'));
  assert.ok(spill, 'the remaining 0.2.0 fields are reported as a spill group');
  assert.ok(spill.sourcePaths.includes('subject.manufactured.hudTag'));
  assert.ok(spill.sourcePaths.includes('subject.rentSchedule[0].unit'));
  assert.ok(!spill.sourcePaths.includes('subject.condo.projectName'), 'project name is mapped');
  assert.ok(!spill.sourcePaths.includes('salesComparison.comparables[0].bedrooms'), 'grid columns are mapped');
  assert.ok(xml.includes('HUD-VA-000123'), 'the manufactured-home tag reaches the addendum');
  assert.ok(xml.includes('_Name="Example Commons"'), 'the project name is written to the 2.6 project');
});

test('expanded 2.6 fixture round-trips the 0.2.0 fields', () => {
  const first = parseUad(XML_26, QUIET).data;

  assert.equal(first.subject.propertyType, 'PUD');
  assert.deepEqual(first.subject.condo, {
    projectName: 'Example Commons',
    hoaDues: 275,
    hoaPeriod: 'Monthly',
    unitsInProject: 48,
    projectPhase: 'Phase 2'
  });

  const comp = first.salesComparison.comparables[0];
  assert.equal(comp.saleType, 'ArmsLengthSale');
  assert.equal(comp.bedrooms, 3);
  assert.equal(comp.bathrooms, 2.5);
  assert.equal(comp.yearBuilt, 2003);
  assert.equal(comp.lotSizeSqFt, 6000);
  assert.equal(comp.garageSpaces, 2);
  assert.equal(comp.basementFinishedSqFt, 400);
  assert.equal(comp.view, 'Neutral');
  assert.equal(comp.location, 'Neutral');

  const { xml } = composeUad(first, { target: '2.6', ...QUIET });
  const second = parseUad(xml, QUIET).data;

  assert.equal(second.subject.propertyType, 'PUD');
  assert.deepEqual(second.subject.condo, first.subject.condo);
  assert.deepEqual(second.salesComparison.comparables[0], first.salesComparison.comparables[0]);
});

test('3.6 -> 2.6 -> 3.6 keeps everything a 1004 can hold', () => {
  const first = parseUad(XML_36_EXPANDED, QUIET).data;
  const { xml } = convertUad(XML_36_EXPANDED, { target: '2.6', ...QUIET });
  const second = parseUad(xml, QUIET).data;

  assert.equal(second.subject.propertyType, first.subject.propertyType);
  assert.deepEqual(second.subject.condo, first.subject.condo);

  const a = first.salesComparison.comparables[0];
  const b = second.salesComparison.comparables[0];
  for (const key of [
    'saleType',
    'bedrooms',
    'bathrooms',
    'yearBuilt',
    'lotSizeSqFt',
    'garageSpaces',
    'basementFinishedSqFt',
    'view',
    'location'
  ]) {
    assert.equal(b[key], a[key], key);
  }
});
