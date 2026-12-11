import test from 'node:test';
import assert from 'node:assert/strict';
import { composeUad, parseUad } from '../src/index.js';

// Hand-written minimal 3.6 fixture. It uses the paths that real vendor files
// use: a DOCUMENT_SETS wrapper, nested IMPROVEMENTS, CAR_STORAGES, acre lot
// sizes, market inventories and a room list with no RoomCount.
const XML = `<?xml version="1.0" encoding="UTF-8"?>
<MESSAGE xmlns="http://www.mismo.org/residential/2009/schemas"
  xmlns:xlink="http://www.w3.org/1999/xlink"
  MISMOReferenceModelIdentifier="3.6.0366">
  <DOCUMENT_SETS>
    <DOCUMENT_SET>
      <DOCUMENTS>
        <DOCUMENT>
          <DEAL_SETS>
            <DEAL_SET>
              <DEALS>
                <DEAL>
                  <SERVICES>
                    <SERVICE>
                      <VALUATION>
                        <VALUATION_RESPONSE>
                          <VALUATION_ANALYSES>
                            <VALUATION_ANALYSIS>
                              <PROPERTIES>
                                <PROPERTY ValuationUseType="SubjectProperty">
                                  <ADDRESS>
                                    <AddressLineText>1 Test St</AddressLineText>
                                    <CityName>Testville</CityName>
                                    <StateCode>NC</StateCode>
                                    <PostalCode>28779</PostalCode>
                                  </ADDRESS>
                                  <PROPERTY_DETAIL>
                                    <DwellingCount>2</DwellingCount>
                                    <LivingUnitExcludingADUCount>2</LivingUnitExcludingADUCount>
                                    <OverallQualityRatingCode>Q4</OverallQualityRatingCode>
                                    <OverallConditionRatingCode>C4</OverallConditionRatingCode>
                                  </PROPERTY_DETAIL>
                                  <IMPROVEMENTS>
                                    <IMPROVEMENT>
                                      <IMPROVEMENT_DETAIL>
                                        <ImprovementType>Dwelling</ImprovementType>
                                        <PropertyStructureBuiltYear>1970</PropertyStructureBuiltYear>
                                      </IMPROVEMENT_DETAIL>
                                      <PROPERTY_UNITS>
                                        <PROPERTY_UNIT>
                                          <PROPERTY_UNIT_AREA>
                                            <UnitStandardAboveGradeFinishedAreaMeasure AreaUnitOfMeasureType="SquareFeet">2000</UnitStandardAboveGradeFinishedAreaMeasure>
                                          </PROPERTY_UNIT_AREA>
                                          <PROPERTY_UNIT_DETAIL>
                                            <BedroomCount>4</BedroomCount>
                                            <FullBathroomCount>2</FullBathroomCount>
                                            <HalfBathroomCount>0</HalfBathroomCount>
                                            <InteriorConditionRatingCode>C4</InteriorConditionRatingCode>
                                            <InteriorQualityRatingCode>Q4</InteriorQualityRatingCode>
                                          </PROPERTY_UNIT_DETAIL>
                                          <ROOMS>
                                            <ROOM><ROOM_DETAIL><RoomType>Bedroom</RoomType></ROOM_DETAIL></ROOM>
                                            <ROOM><ROOM_DETAIL><RoomType>Bedroom</RoomType></ROOM_DETAIL></ROOM>
                                            <ROOM><ROOM_DETAIL><RoomType>FullBathroom</RoomType></ROOM_DETAIL></ROOM>
                                            <ROOM><ROOM_DETAIL><RoomType>Kitchen</RoomType></ROOM_DETAIL></ROOM>
                                            <ROOM><ROOM_DETAIL><RoomType>Living</RoomType></ROOM_DETAIL></ROOM>
                                          </ROOMS>
                                        </PROPERTY_UNIT>
                                      </PROPERTY_UNITS>
                                    </IMPROVEMENT>
                                  </IMPROVEMENTS>
                                  <SITE>
                                    <SITE_SIZE_LAYOUT>
                                      <LotSizeAreaMeasure AreaUnitOfMeasureType="Acres">0.5</LotSizeAreaMeasure>
                                    </SITE_SIZE_LAYOUT>
                                    <SITE_ZONING>
                                      <SITE_ZONING_DETAIL>
                                        <SiteZoningClassificationIdentifier>R-1</SiteZoningClassificationIdentifier>
                                        <SiteZoningComplianceType>Legal</SiteZoningComplianceType>
                                      </SITE_ZONING_DETAIL>
                                    </SITE_ZONING>
                                  </SITE>
                                  <MARKET>
                                    <MARKET_DETAIL>
                                      <MarketInventoryLookbackMonthsCount>12</MarketInventoryLookbackMonthsCount>
                                    </MARKET_DETAIL>
                                    <MARKET_INVENTORIES>
                                      <MARKET_INVENTORY>
                                        <MarketInventoryCount>6</MarketInventoryCount>
                                        <MarketInventoryMedianDaysOnMarketCount>30</MarketInventoryMedianDaysOnMarketCount>
                                        <MarketInventoryType>ActiveListings</MarketInventoryType>
                                      </MARKET_INVENTORY>
                                      <MARKET_INVENTORY>
                                        <MarketInventoryCount>12</MarketInventoryCount>
                                        <MarketInventoryMedianPriceAmount>300000</MarketInventoryMedianPriceAmount>
                                        <MarketInventoryType>TotalSales</MarketInventoryType>
                                      </MARKET_INVENTORY>
                                    </MARKET_INVENTORIES>
                                  </MARKET>
                                  <SALES_CONTRACTS>
                                    <SALES_CONTRACT>
                                      <SALES_CONTRACT_DETAIL>
                                        <SalesContractAmount>390000</SalesContractAmount>
                                        <SalesContractDate>2025-01-01</SalesContractDate>
                                        <ArmsLengthIndicator>true</ArmsLengthIndicator>
                                      </SALES_CONTRACT_DETAIL>
                                    </SALES_CONTRACT>
                                  </SALES_CONTRACTS>
                                </PROPERTY>
                                <PROPERTY ValuationUseType="SalesComparable" xlink:label="PROPERTY_SALESCOMP1">
                                  <ADDRESS>
                                    <AddressLineText>2 Comp St</AddressLineText>
                                    <CityName>Testville</CityName>
                                    <StateCode>NC</StateCode>
                                    <PostalCode>28779</PostalCode>
                                  </ADDRESS>
                                  <CAR_STORAGES>
                                    <CAR_STORAGE>
                                      <CAR_STORAGE_DETAIL>
                                        <CarStorageType>Garage</CarStorageType>
                                        <ParkingSpacesCount>2</ParkingSpacesCount>
                                      </CAR_STORAGE_DETAIL>
                                    </CAR_STORAGE>
                                    <CAR_STORAGE>
                                      <CAR_STORAGE_DETAIL>
                                        <CarStorageType>Driveway</CarStorageType>
                                        <ParkingSpacesCount>1</ParkingSpacesCount>
                                      </CAR_STORAGE_DETAIL>
                                    </CAR_STORAGE>
                                  </CAR_STORAGES>
                                  <COMPARABLE>
                                    <COMPARABLE_DETAIL>
                                      <PropertyOrdinalNumber>1</PropertyOrdinalNumber>
                                      <SalePriceNetTotalAdjustmentAmount>-10000</SalePriceNetTotalAdjustmentAmount>
                                      <AdjustedSalesPriceAmount>340000</AdjustedSalesPriceAmount>
                                      <ProximityToSubjectDistanceLinearMeasure LinearUnitOfMeasureType="Miles">1.5</ProximityToSubjectDistanceLinearMeasure>
                                      <ComparableWeightType>Most</ComparableWeightType>
                                    </COMPARABLE_DETAIL>
                                  </COMPARABLE>
                                  <IMPROVEMENTS>
                                    <IMPROVEMENT>
                                      <IMPROVEMENT_DETAIL>
                                        <ImprovementType>Dwelling</ImprovementType>
                                        <PropertyStructureBuiltYear>1980</PropertyStructureBuiltYear>
                                      </IMPROVEMENT_DETAIL>
                                      <PROPERTY_UNITS>
                                        <PROPERTY_UNIT>
                                          <PROPERTY_UNIT_AREA>
                                            <UnitStandardAboveGradeFinishedAreaMeasure AreaUnitOfMeasureType="SquareFeet">1500</UnitStandardAboveGradeFinishedAreaMeasure>
                                            <UnitStandardBelowGradeFinishedAreaMeasure AreaUnitOfMeasureType="SquareFeet">200</UnitStandardBelowGradeFinishedAreaMeasure>
                                          </PROPERTY_UNIT_AREA>
                                          <PROPERTY_UNIT_DETAIL>
                                            <BedroomCount>3</BedroomCount>
                                            <FullBathroomCount>2</FullBathroomCount>
                                            <HalfBathroomCount>0</HalfBathroomCount>
                                            <InteriorConditionRatingCode>C3</InteriorConditionRatingCode>
                                            <InteriorQualityRatingCode>Q3</InteriorQualityRatingCode>
                                          </PROPERTY_UNIT_DETAIL>
                                        </PROPERTY_UNIT>
                                      </PROPERTY_UNITS>
                                    </IMPROVEMENT>
                                  </IMPROVEMENTS>
                                  <SALES_HISTORIES>
                                    <SALES_HISTORY>
                                      <OwnershipTransferTransactionAmount>350000</OwnershipTransferTransactionAmount>
                                      <OwnershipTransferDate>2025-01-01</OwnershipTransferDate>
                                      <OwnershipTransferTransactionType>Sale</OwnershipTransferTransactionType>
                                    </SALES_HISTORY>
                                  </SALES_HISTORIES>
                                  <SITE>
                                    <SITE_SIZE_LAYOUT>
                                      <LotSizeAreaMeasure AreaUnitOfMeasureType="Acres">0.25</LotSizeAreaMeasure>
                                    </SITE_SIZE_LAYOUT>
                                    <SITE_VIEWS>
                                      <SITE_VIEW>
                                        <ViewType>Mountain</ViewType>
                                      </SITE_VIEW>
                                    </SITE_VIEWS>
                                  </SITE>
                                </PROPERTY>
                              </PROPERTIES>
                              <VALUATION_REPORT>
                                <VALUATION_REPORT_DETAIL>
                                  <AppraiserFileIdentifier>REG-1</AppraiserFileIdentifier>
                                </VALUATION_REPORT_DETAIL>
                                <VALUATION_RECONCILIATION>
                                  <VALUATION_RECONCILIATION_SUMMARY>
                                    <VALUATION_RECONCILIATION_SUMMARY_DETAIL>
                                      <OpinionOfValueAmount>400000</OpinionOfValueAmount>
                                      <AppraisalReportEffectiveDate>2025-01-15</AppraisalReportEffectiveDate>
                                      <PropertyAsIsConditionRatingCode>C3</PropertyAsIsConditionRatingCode>
                                    </VALUATION_RECONCILIATION_SUMMARY_DETAIL>
                                  </VALUATION_RECONCILIATION_SUMMARY>
                                </VALUATION_RECONCILIATION>
                              </VALUATION_REPORT>
                            </VALUATION_ANALYSIS>
                          </VALUATION_ANALYSES>
                        </VALUATION_RESPONSE>
                      </VALUATION>
                    </SERVICE>
                  </SERVICES>
                </DEAL>
              </DEALS>
            </DEAL_SET>
          </DEAL_SETS>
        </DOCUMENT>
      </DOCUMENTS>
    </DOCUMENT_SET>
  </DOCUMENT_SETS>
</MESSAGE>`;

test('real-world 3.6 paths: nested units, acres, garage, market trend', () => {
  const parsed = parseUad(XML, { silent: true });
  const data = parsed.data;

  assert.equal(data.subject.unitCount, 2);
  assert.equal(data.site.areaSqFt, 21780);
  assert.equal(data.improvements.structures[0].totalRooms, 5);
  assert.deepEqual(data.neighborhood.marketTrend, {
    months: 12,
    medianSalePrice: 300000,
    daysOnMarket: 30,
    supplyMonths: 6,
    activeListings: 6,
    totalSales: 12
  });
  assert.equal(data.reconciliation.asIsCondition, 'C3');

  const comp = data.salesComparison.comparables[0];
  assert.equal(comp.glaSqFt, 1500);
  assert.equal(comp.bedrooms, 3);
  assert.equal(comp.bathrooms, 2);
  assert.equal(comp.basementFinishedSqFt, 200);
  assert.equal(comp.garageSpaces, 2);
  assert.equal(comp.lotSizeSqFt, 10890);
  assert.equal(comp.condition, 'C3');
  assert.equal(comp.quality, 'Q3');

  const { xml } = composeUad(data, { target: '3.6', silent: true });
  const second = parseUad(xml, { silent: true });
  assert.deepEqual(second.data.subject, data.subject);
  assert.deepEqual(second.data.site, data.site);
  assert.deepEqual(second.data.neighborhood, data.neighborhood);
  assert.deepEqual(second.data.improvements, data.improvements);
  assert.deepEqual(second.data.salesComparison, data.salesComparison);
  assert.deepEqual(second.data.reconciliation, data.reconciliation);
});

test('real-world 3.6 paths survive a 2.6 conversion', () => {
  const parsed = parseUad(XML, { silent: true });
  const { xml } = composeUad(parsed.data, { target: '2.6', formType: '1025', silent: true });
  const second = parseUad(xml, { silent: true });

  assert.equal(second.formType, '1025');
  assert.equal(second.data.subject.unitCount, 2);
  assert.equal(second.data.improvements.structures[0].totalRooms, 5);
  const comp = second.data.salesComparison.comparables[0];
  assert.equal(comp.glaSqFt, 1500);
  assert.equal(comp.garageSpaces, 2);
  assert.equal(comp.basementFinishedSqFt, 200);
  assert.equal(comp.lotSizeSqFt, 10890);
});
