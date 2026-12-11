/**
 * Phase 6 form adapters: 1073, 1025, 1004C and 1004MC.
 * Each form parses, composes and converts through the same canonical model.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { composeUad, convertUad, parseUad } from '../src/index.js';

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

test('1004MC carries the market-trend data', () => {
  const parsed = parseUad(readFixture('uad26-1004mc-basic.xml'), QUIET);
  assert.equal(parsed.formType, '1004MC');
  assert.deepEqual(parsed.data.neighborhood.marketTrend, {
    months: 12,
    medianSalePrice: 480000,
    daysOnMarket: 28,
    supplyMonths: 3.5
  });

  const { xml } = composeUad(parsed.data, { target: '2.6', formType: '1004MC', ...QUIET });
  assert.match(xml, /AppraisalFormType="FNM1004MC"/);
  const second = parseUad(xml, QUIET);
  assert.equal(second.formType, '1004MC');
  assert.deepEqual(second.data.neighborhood.marketTrend, parsed.data.neighborhood.marketTrend);

  const to36 = convertUad(xml, { target: '3.6', ...QUIET });
  assert.equal(to36.data.neighborhood.marketTrend.medianSalePrice, 480000);
});
