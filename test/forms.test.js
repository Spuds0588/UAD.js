/**
 * Phase 6 form adapters: 1073, 1025, 1004C and 1004MC.
 * Each form parses, composes and converts through the same canonical model.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { composeUad, convertUad, detectUadForm, detectUadFormat, parseUad } from '../src/index.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const readFixture = (name) => readFileSync(join(HERE, '..', 'fixtures', 'synthetic', name), 'utf8');
const QUIET = { silent: true };

test('1073 parses and composes the condo form', () => {
  const parsed = parseUad(readFixture('uad26-1073-basic.xml'), QUIET);
  assert.equal(parsed.formType, '1073');
  assert.equal(parsed.data.subject.propertyType, 'Condo');
  assert.equal(parsed.data.subject.condo.projectName, 'Condo Commons');
  assert.equal(parsed.data.subject.condo.hoaDues, 310);

  const { xml } = composeUad(parsed.data, { target: '2.6', formType: '1073', ...QUIET });
  assert.match(xml, /AppraisalFormType="FNM1073"/);
  const second = parseUad(xml, QUIET);
  assert.equal(second.formType, '1073');
  assert.deepEqual(second.data.subject.condo, parsed.data.subject.condo);

  const to36 = convertUad(xml, { target: '3.6', ...QUIET });
  assert.equal(to36.data.subject.condo.projectName, 'Condo Commons');
});

test('1025 carries the unit count and rent schedule', () => {
  const parsed = parseUad(readFixture('uad26-1025-basic.xml'), QUIET);
  assert.equal(parsed.formType, '1025');
  assert.equal(parsed.data.subject.propertyType, 'MultiFamily');
  assert.equal(parsed.data.subject.unitCount, 2);
  assert.deepEqual(parsed.data.subject.rentSchedule, [
    { unit: 'Unit A', monthlyRent: 1450, leaseTerm: '12 months' },
    { unit: 'Unit B', monthlyRent: 1350, leaseTerm: '12 months' }
  ]);

  const { xml } = composeUad(parsed.data, { target: '2.6', formType: '1025', ...QUIET });
  assert.match(xml, /AppraisalFormType="FNM1025"/);
  assert.match(xml, /_UnitCount="2"/);
  const second = parseUad(xml, QUIET);
  assert.equal(second.formType, '1025');
  assert.equal(second.data.subject.unitCount, 2);
  assert.deepEqual(second.data.subject.rentSchedule, parsed.data.subject.rentSchedule);

  const to36 = convertUad(xml, { target: '3.6', ...QUIET });
  assert.equal(to36.data.subject.unitCount, 2);
  assert.deepEqual(to36.data.subject.rentSchedule, parsed.data.subject.rentSchedule);
});

test('1004C carries the manufactured-home data', () => {
  const parsed = parseUad(readFixture('uad26-1004c-basic.xml'), QUIET);
  assert.equal(parsed.formType, '1004C');
  assert.equal(parsed.data.subject.propertyType, 'ManufacturedHome');
  assert.deepEqual(parsed.data.subject.manufactured, {
    hudTag: 'HUD-VA-000777',
    serialNumber: 'SN-112233',
    titleNumber: 'VA-445566',
    foundationType: 'Permanent'
  });

  const { xml } = composeUad(parsed.data, { target: '2.6', formType: '1004C', ...QUIET });
  assert.match(xml, /AppraisalFormType="FNM1004C"/);
  const second = parseUad(xml, QUIET);
  assert.equal(second.formType, '1004C');
  assert.deepEqual(second.data.subject.manufactured, parsed.data.subject.manufactured);

  const to36 = convertUad(xml, { target: '3.6', ...QUIET });
  assert.equal(to36.data.subject.manufactured.hudTag, 'HUD-VA-000777');
});

test('a 3.6 condo document selects Form 1073', () => {
  const parsed = parseUad(readFixture('uad36-condo.xml'), QUIET);
  assert.equal(parsed.formType, 'URAR');
  assert.equal(parsed.data.subject.propertyType, 'Condo');
  assert.equal(parsed.data.subject.condo.projectName, 'Example Condominium');
  assert.equal(detectUadForm(parsed.data), '1073');
  assert.equal(composeUad(parsed.data, { target: '2.6', ...QUIET }).report.formType, '1073');
});

test('a 3.6 manufactured-home document selects Form 1004C', () => {
  const parsed = parseUad(readFixture('uad36-manufactured.xml'), QUIET);
  assert.equal(parsed.formType, 'URAR');
  assert.equal(parsed.data.subject.propertyType, 'ManufacturedHome');
  assert.equal(parsed.data.subject.manufactured.hudTag, 'HUD-VA-000777');
  assert.equal(detectUadForm(parsed.data), '1004C');
  assert.equal(composeUad(parsed.data, { target: '2.6', ...QUIET }).report.formType, '1004C');
});

test('3.6 comparable data sources come from DATA_SOURCE relationships', () => {
  const parsed = parseUad(readFixture('uad36-comparable-sources.xml'), QUIET);
  const [first, second] = parsed.data.salesComparison.comparables;
  assert.equal(first.dataSource, 'MLS');
  assert.equal(first.verificationSource, 'ExteriorInspection');
  assert.equal(second.dataSource, 'MLS');
  assert.equal(second.verificationSource, '');

  const { xml } = composeUad(parsed.data, { target: '3.6', ...QUIET });
  const again = parseUad(xml, QUIET);
  assert.equal(again.data.salesComparison.comparables[0].dataSource, 'MLS');
  assert.equal(again.data.salesComparison.comparables[0].verificationSource, 'ExteriorInspection');
  assert.equal(again.data.salesComparison.comparables[1].dataSource, 'MLS');
});

test('3.6 relationship arcs outside data sources survive a round trip', () => {
  const parsed = parseUad(readFixture('uad36-relationships.xml'), QUIET);
  assert.equal(parsed.data.relationships.length, 2);
  assert.equal(
    parsed.data.relationships[0].arcrole,
    'urn:fdc:mismo.org:2009:residential/SIGNATORY_IsAssociatedWith_ROLE'
  );
  assert.equal(parsed.data.relationships[0].from, 'SIGNATORY_Appraiser');
  assert.equal(parsed.data.relationships[1].to, 'IMPROVEMENT_SubjectDwelling');

  const { xml } = composeUad(parsed.data, { target: '3.6', ...QUIET });
  const again = parseUad(xml, QUIET);
  assert.equal(again.data.relationships.length, 2);
  assert.equal(again.data.relationships[0].from, 'SIGNATORY_Appraiser');
  assert.equal(
    again.data.relationships[1].arcrole,
    'urn:fdc:mismo.org:2009:residential/DEFECT_ContainsDefectOf_IMPROVEMENT'
  );
});

test('a namespace-prefixed 3.6 root parses like the default namespace', () => {
  const plainXml = readFixture('uad36-urar-basic.xml');
  const prefixedXml = readFixture('uad36-urar-prefixed.xml');
  assert.equal(detectUadFormat(prefixedXml), '3.6');

  const plain = parseUad(plainXml, QUIET);
  const prefixed = parseUad(prefixedXml, QUIET);
  assert.equal(prefixed.formType, 'URAR');
  assert.equal(prefixed.formType, plain.formType);
  assert.deepEqual(prefixed.data, plain.data);

  const { xml } = composeUad(prefixed.data, { target: '3.6', ...QUIET });
  const again = parseUad(xml, QUIET);
  assert.equal(again.data.subject.address.street, plain.data.subject.address.street);
});

test('a 3.6 update report keeps its document type', () => {
  const parsed = parseUad(readFixture('uad36-update.xml'), QUIET);
  assert.equal(parsed.formType, 'AppraisalUpdate');
  assert.match(parsed.report.notes.join(' '), /ValuationUpdate/);
  const { xml } = composeUad(parsed.data, { target: '3.6', ...QUIET });
  assert.match(xml, /<DocumentType>ValuationUpdate<\/DocumentType>/);
  assert.match(xml, /Synthetic update comment/);
  const again = parseUad(xml, QUIET);
  assert.equal(again.formType, 'AppraisalUpdate');
  const to26 = composeUad(parsed.data, { target: '2.6', ...QUIET });
  assert.equal(to26.report.formType, '1004D');
  assert.match(to26.xml, /AppraisalFormType="FNM1004D"/);
  assert.match(to26.xml, /Synthetic update comment/);
});

test('a 3.6 completion report keeps its document type and defects', () => {
  const parsed = parseUad(readFixture('uad36-completion.xml'), QUIET);
  assert.equal(parsed.formType, 'CompletionReport');
  assert.equal(parsed.data.improvements.structures.length, 1);
  assert.equal(parsed.data.improvements.structures[0].defects.length, 2);
  const { xml } = composeUad(parsed.data, { target: '3.6', ...QUIET });
  assert.match(xml, /<DocumentType>ValuationCompletion<\/DocumentType>/);
  assert.match(xml, /Synthetic completion item/);
  const again = parseUad(xml, QUIET);
  assert.equal(again.formType, 'CompletionReport');
  assert.equal(again.data.improvements.structures[0].defects.length, 2);
  const to26 = composeUad(parsed.data, { target: '2.6', ...QUIET });
  assert.equal(to26.report.formType, '1004D');
  assert.match(to26.xml, /AppraisalCompletionCertificateIndicator="Y"/);
  assert.match(to26.xml, /REPAIR_ITEM/);
});

test('a 2.6 1004D update report parses and composes', () => {
  const parsed = parseUad(readFixture('uad26-1004d-update.xml'), QUIET);
  assert.equal(parsed.formType, 'AppraisalUpdate');
  assert.equal(parsed.data.metadata.formType, 'AppraisalUpdate');
  assert.equal(parsed.data.reconciliation.indicatedValue, 491000);
  assert.equal(parsed.data.improvements.structures[0].defects.length, 0);
  assert.match(parsed.report.notes.join(' '), /1004D/);

  const { xml, report } = composeUad(parsed.data, { target: '2.6', ...QUIET });
  assert.equal(report.formType, '1004D');
  assert.match(xml, /AppraisalFormType="FNM1004D"/);
  assert.match(xml, /AppraisalUpdateIndicator="Y"/);
  assert.match(xml, /AppraisalCompletionCertificateIndicator="N"/);
  assert.match(xml, /Synthetic update narrative/);
  assert.doesNotMatch(xml, /COMPARABLE_SALE/);
  assert.doesNotMatch(xml, /COST_ANALYSIS/);

  const again = parseUad(xml, QUIET);
  assert.equal(again.formType, 'AppraisalUpdate');
  assert.equal(again.data.reconciliation.indicatedValue, 491000);
  assert.equal(again.data.improvements.structures[0].defects.length, 0);
  assert.match(again.data.unmappedFields.map((field) => field.value).join(' '), /Synthetic update narrative/);

  const to36 = convertUad(xml, { target: '3.6', ...QUIET });
  assert.equal(to36.data.metadata.formType, 'AppraisalUpdate');
  assert.match(to36.xml, /ValuationUpdate/);
  assert.match(to36.xml, /Synthetic update narrative/);
});

test('a 2.6 1004D completion report carries multiple defects', () => {
  const parsed = parseUad(readFixture('uad26-1004d-completion.xml'), QUIET);
  assert.equal(parsed.formType, 'CompletionReport');
  assert.equal(parsed.data.metadata.formType, 'CompletionReport');
  assert.equal(parsed.data.improvements.structures[0].defects.length, 2);
  assert.deepEqual(
    parsed.data.improvements.structures[0].defects.map((defect) => defect.description),
    ['Install missing handrail at rear steps.', 'Repair water-damaged carpet in hall.']
  );
  assert.deepEqual(
    parsed.data.improvements.structures[0].defects.map((defect) => defect.costToRepair),
    [500, 3000]
  );
  assert.equal(parsed.data.improvements.structures[0].defects[0].severity, 'Cosmetic');

  const { xml, report } = composeUad(parsed.data, { target: '2.6', ...QUIET });
  assert.equal(report.formType, '1004D');
  assert.match(xml, /AppraisalFormType="FNM1004D"/);
  assert.match(xml, /AppraisalCompletionCertificateIndicator="Y"/);
  assert.match(xml, /Synthetic completion narrative/);
  assert.match(xml, /REPAIR_ITEM/);
  assert.match(xml, /Install missing handrail/);
  assert.match(xml, /Repair water-damaged carpet/);
  assert.doesNotMatch(xml, /COMPARABLE_SALE/);

  const again = parseUad(xml, QUIET);
  assert.equal(again.formType, 'CompletionReport');
  assert.equal(again.data.improvements.structures[0].defects.length, 2);
  assert.deepEqual(
    again.data.improvements.structures[0].defects.map((defect) => defect.costToRepair),
    [500, 3000]
  );

  const to36 = convertUad(xml, { target: '3.6', ...QUIET });
  assert.equal(to36.data.metadata.formType, 'CompletionReport');
  assert.equal(to36.data.improvements.structures[0].defects.length, 2);
  assert.match(to36.xml, /ValuationCompletion/);
  assert.match(to36.xml, /Install missing handrail/);
  assert.match(to36.xml, /Synthetic completion narrative/);
});

test('3.6 property type selects the 2.6 form', () => {
  const parsed = parseUad(readFixture('uad36-urar-expanded.xml'), QUIET);
  const formFor = (propertyType) => {
    parsed.data.subject.propertyType = propertyType;
    return composeUad(parsed.data, { target: '2.6', ...QUIET }).report.formType;
  };
  assert.equal(formFor('Condo'), '1073');
  assert.equal(formFor('MultiFamily'), '1025');
  assert.equal(formFor('ManufacturedHome'), '1004C');
  parsed.data.subject.unitCount = 1;
  assert.equal(formFor('SingleFamily'), '1004');
});

test('an unsupported 2.6 form is refused on compose', () => {
  const xml = readFixture('uad26-1004-basic.xml').replace('FNM1004', 'FNM2055');
  const parsed = parseUad(xml, QUIET);
  assert.equal(parsed.formType, '1004');
  assert.equal(parsed.data.metadata.sourceFormCode, 'FNM2055');
  assert.throws(() => composeUad(parsed.data, { target: '2.6', ...QUIET }), /FNM2055 is not supported/);
  assert.throws(() => composeUad(parsed.data, { target: '3.6', ...QUIET }), /FNM2055 is not supported/);
});

test('1004MC carries the market-trend data', () => {
  const parsed = parseUad(readFixture('uad26-1004mc-basic.xml'), QUIET);
  assert.equal(parsed.formType, '1004MC');
  assert.deepEqual(parsed.data.neighborhood.marketTrend, {
    months: 12,
    medianSalePrice: 480000,
    daysOnMarket: 28,
    supplyMonths: 3.5,
    activeListings: null,
    totalSales: null
  });

  const { xml } = composeUad(parsed.data, { target: '2.6', formType: '1004MC', ...QUIET });
  assert.match(xml, /AppraisalFormType="FNM1004MC"/);
  const second = parseUad(xml, QUIET);
  assert.equal(second.formType, '1004MC');
  assert.deepEqual(second.data.neighborhood.marketTrend, parsed.data.neighborhood.marketTrend);

  const to36 = convertUad(xml, { target: '3.6', ...QUIET });
  assert.equal(to36.data.neighborhood.marketTrend.medianSalePrice, 480000);
});
