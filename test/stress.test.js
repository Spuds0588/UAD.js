/**
 * Phase 4 stress tests: large files must parse and convert without keeping the
 * Base64 payload in the model, and without blowing the time budget.
 *
 * The files are generated in memory, so no large fixture is committed.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { convertUad, parseUad } from '../src/index.js';

const QUIET = { silent: true };
const TIME_BUDGET_MS = 5000;

function buildUad36({ comparables = 120, payloadBytes = 1_200_000 } = {}) {
  const payload = Buffer.from('stress-image-'.repeat(Math.ceil(payloadBytes / 13))).toString('base64');
  const comps = Array.from({ length: comparables }, (_, i) => `
        <PROPERTY ValuationUseType="SalesComparable" xlink:label="PROPERTY_SALESCOMP${i + 1}">
          <ADDRESS><AddressLineText>${i + 1} Stress St</AddressLineText><CityName>Exampleville</CityName>
            <StateCode>VA</StateCode><PostalCode>2200${i % 10}</PostalCode></ADDRESS>
          <SALES_HISTORIES><SALES_HISTORY>
            <OwnershipTransferDate>2026-01-15</OwnershipTransferDate>
            <OwnershipTransferTransactionAmount>${400000 + i}</OwnershipTransferTransactionAmount>
            <OwnershipTransferTransactionType>Sale</OwnershipTransferTransactionType>
          </SALES_HISTORY></SALES_HISTORIES>
          <PROPERTY_UNITS><PROPERTY_UNIT><PROPERTY_UNIT_AREA>
            <UnitStandardAboveGradeFinishedAreaMeasure>${1500 + i}</UnitStandardAboveGradeFinishedAreaMeasure>
          </PROPERTY_UNIT_AREA></PROPERTY_UNIT></PROPERTY_UNITS>
          <COMPARABLE><COMPARABLE_DETAIL>
            <PropertyOrdinalNumber>${i + 1}</PropertyOrdinalNumber>
            <SalePriceNetTotalAdjustmentAmount>1000</SalePriceNetTotalAdjustmentAmount>
            <AdjustedSalesPriceAmount>${401000 + i}</AdjustedSalesPriceAmount>
          </COMPARABLE_DETAIL></COMPARABLE>
        </PROPERTY>`).join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<MESSAGE xmlns:xlink="http://www.w3.org/1999/xlink" xmlns="http://www.mismo.org/residential/2009/schemas" MISMOReferenceModelIdentifier="3.6.0366">
  <DOCUMENT_SETS><DOCUMENT_SET><DOCUMENTS><DOCUMENT>
    <DEAL_SETS><DEAL_SET><DEALS><DEAL><SERVICES><SERVICE><VALUATION><VALUATION_RESPONSE><VALUATION_ANALYSES><VALUATION_ANALYSIS>
      <PROPERTIES>
        <PROPERTY ValuationUseType="SubjectProperty">
          <ADDRESS><AddressLineText>1 Stress Way</AddressLineText><CityName>Exampleville</CityName>
            <StateCode>VA</StateCode><PostalCode>22000</PostalCode></ADDRESS>
          <IMPROVEMENTS><IMPROVEMENT>
            <IMPROVEMENT_DETAIL><ImprovementType>Dwelling</ImprovementType>
              <PropertyStructureBuiltYear>2000</PropertyStructureBuiltYear></IMPROVEMENT_DETAIL>
            <PROPERTY_UNITS><PROPERTY_UNIT><PROPERTY_UNIT_AREA>
              <UnitStandardAboveGradeFinishedAreaMeasure>1800</UnitStandardAboveGradeFinishedAreaMeasure>
            </PROPERTY_UNIT_AREA></PROPERTY_UNIT></PROPERTY_UNITS>
          </IMPROVEMENT></IMPROVEMENTS>
          <PROPERTY_DETAIL><OverallConditionRatingCode>C3</OverallConditionRatingCode>
            <OverallQualityRatingCode>Q3</OverallQualityRatingCode></PROPERTY_DETAIL>
          <EMBEDDED_IMAGE><ImageData>${payload}</ImageData></EMBEDDED_IMAGE>
        </PROPERTY>${comps}
      </PROPERTIES>
      <VALUATION_REPORT><VALUATION_RECONCILIATION><VALUATION_RECONCILIATION_SUMMARY>
        <VALUATION_RECONCILIATION_SUMMARY_DETAIL>
          <OpinionOfValueAmount>500000</OpinionOfValueAmount>
        </VALUATION_RECONCILIATION_SUMMARY_DETAIL>
      </VALUATION_RECONCILIATION_SUMMARY></VALUATION_RECONCILIATION></VALUATION_REPORT>
    </VALUATION_ANALYSIS></VALUATION_ANALYSES></VALUATION_RESPONSE></VALUATION></SERVICE></SERVICES></DEAL></DEALS></DEAL_SET></DEAL_SETS>
  </DOCUMENT></DOCUMENTS></DOCUMENT_SET></DOCUMENT_SETS>
</MESSAGE>`;
}

function buildUad26({ comparables = 100 } = {}) {
  const rows = Array.from({ length: comparables }, (_, i) => `
      <COMPARABLE_SALE PropertySequenceIdentifier="${i + 1}" PropertySalesAmount="${400000 + i}"
        SalePriceTotalAdjustmentAmount="1000" AdjustedSalesPriceAmount="${401000 + i}">
        <ADDRESS _StreetAddress="${i + 1} Stress St" _City="Exampleville" _State="VA" _PostalCode="2200${i % 10}"/>
        <STRUCTURE GrossLivingAreaSquareFeetCount="${1500 + i}"/>
      </COMPARABLE_SALE>`).join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<VALUATION_RESPONSE xmlns="http://www.mismo.org/residential/2009/schemas">
  <REPORT AppraisalFormType="FNM1004" AppraiserAdditionalFileIdentifier="STRESS-1004"/>
  <PROPERTY _StreetAddress="1 Stress Way" _City="Exampleville" _State="VA" _PostalCode="22000" _County="Example">
    <STRUCTURE PropertyStructureBuiltYear="2000" GrossLivingAreaSquareFeetCount="1800" TotalRoomCount="7" TotalBedroomCount="3" TotalBathroomCount="2"/>
  </PROPERTY>
  <VALUATION_METHODS><SALES_COMPARISON ValueIndicatedBySalesComparisonApproachAmount="500000">${rows}
  </SALES_COMPARISON></VALUATION_METHODS>
  <VALUATION PropertyAppraisedValueAmount="500000" AppraisalEffectiveDate="2026-03-10"/>
</VALUATION_RESPONSE>`;
}

test('a large 3.6 file parses fast and keeps the payload out of the model', () => {
  const xml = buildUad36();
  const started = Date.now();
  const parsed = parseUad(xml, QUIET);
  const elapsed = Date.now() - started;

  assert.equal(parsed.attachments.length, 1);
  assert.equal(parsed.data.salesComparison.comparables.length, 120);
  assert.equal(parsed.data.improvements.structures[0].glaSqFt, 1800);
  const modelSize = JSON.stringify(parsed.data).length;
  assert.ok(modelSize < 200_000, `model JSON must stay small, got ${modelSize} bytes`);
  assert.ok(elapsed < TIME_BUDGET_MS, `parse took ${elapsed}ms`);
});

test('a large 3.6 file converts to 2.6 with the attachment intact', () => {
  const xml = buildUad36();
  const started = Date.now();
  const { xml: out, report } = convertUad(xml, { target: '2.6', ...QUIET });
  const elapsed = Date.now() - started;

  assert.equal(report.dropped.length, 0);
  assert.match(out, /<VALUATION_RESPONSE/);
  assert.match(out, /PropertySalesAmount="400000"/);
  assert.match(out, /<EMBEDDED_FILE>/);
  assert.ok(out.length > 1_000_000, 'the payload must be rehydrated into the output');
  assert.ok(elapsed < TIME_BUDGET_MS, `convert took ${elapsed}ms`);
});

test('a large 2.6 file converts to 3.6 with every comparable', () => {
  const xml = buildUad26();
  const started = Date.now();
  const { data, report } = convertUad(xml, { target: '3.6', ...QUIET });
  const elapsed = Date.now() - started;

  assert.equal(data.salesComparison.comparables.length, 100);
  assert.equal(data.salesComparison.comparables[99].salePrice, 400099);
  assert.equal(report.dropped.length, 0);
  assert.ok(elapsed < TIME_BUDGET_MS, `convert took ${elapsed}ms`);
});
