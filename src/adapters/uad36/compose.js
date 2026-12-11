/**
 * UAD 3.6 URAR composer: canonical Uad36Record -> MISMO 3.6 XML.
 *
 * Known fields are written into the URAR containers. Values captured as
 * `unmappedFields` during parsing are put back by their recorded path, so a
 * 3.6 -> 3.6 round trip keeps every domain value.
 */
import { buildXml, childText, getChild, getChildren, makeElement, rehydrateBase64, writePath } from '../../xml/codec.js';
import { addDropped, addCombined, addMissing, addNote, createReport, finalizeReport } from '../../model/report.js';
import { createLogger } from '../../utils/logger.js';
import { formatSpilloverText } from '../../utils/spillover.js';
import { UAD36_ANALYSIS_PATH } from './parse.js';

const MESSAGE_NAMESPACE = 'http://www.mismo.org/residential/2009/schemas';
const XLINK_NAMESPACE = 'http://www.w3.org/1999/xlink';
const GSE_NAMESPACE = 'http://www.datamodelextension.org';
const REFERENCE_MODEL = '3.6.0366';

function baseDocument() {
  const root = makeElement('MESSAGE', {
    'xmlns:xlink': XLINK_NAMESPACE,
    xmlns: MESSAGE_NAMESPACE,
    'xmlns:gse': GSE_NAMESPACE,
    MISMOReferenceModelIdentifier: REFERENCE_MODEL
  });
  return root;
}

function ensure(root, path) {
  const segments = path.split('/');
  let current = root;
  for (const segment of segments) {
    const m = /^([^[\]]+)(?:\[(\d+)\])?$/.exec(segment);
    if (!m) return current;
    const index = m[2] === undefined ? 0 : Number(m[2]);
    const found = current.children.filter((child) => child.name === m[1]);
    while (found.length <= index) {
      const created = makeElement(m[1]);
      current.children.push(created);
      found.push(created);
    }
    current = found[index];
  }
  return current;
}

function writeNumber(root, path, value) {
  if (value === null || value === undefined || value === '') return;
  writePath(root, path, String(value));
}

function attrs(root, path, values) {
  const node = ensure(root, path);
  for (const [name, value] of Object.entries(values)) {
    if (value !== null && value !== undefined && value !== '') node.attrs[name] = String(value);
  }
  return node;
}

/**
 * Compose UAD 3.6 XML from a canonical record.
 * @param {object} data Uad36Record
 * @param {{ attachments?: object[], debug?: boolean, silent?: boolean, formType?: string }} [options]
 * @returns {{ xml: string, report: object }}
 */
export function composeUad36(data, options = {}) {
  const logger = createLogger('compose', options);
  const report = createReport({ sourceFormat: data?.metadata?.sourceFormat || '3.6', targetFormat: '3.6' });
  report.formType = options.formType || data?.metadata?.formType || 'URAR';

  const root = baseDocument();
  const analysis = ensure(root, UAD36_ANALYSIS_PATH);

  const subject = attrs(analysis, 'PROPERTIES/PROPERTY', { ValuationUseType: 'SubjectProperty' });
  writePath(subject, 'ADDRESS/AddressLineText', data?.subject?.address?.street);
  writePath(subject, 'ADDRESS/AddressAdditionalLineText', data?.subject?.address?.unit);
  writePath(subject, 'ADDRESS/CityName', data?.subject?.address?.city);
  writePath(subject, 'ADDRESS/StateCode', data?.subject?.address?.state);
  writePath(subject, 'ADDRESS/PostalCode', data?.subject?.address?.zip);
  writePath(subject, 'ADDRESS/CountyName', data?.subject?.address?.county);
  writePath(subject, 'PARCEL_SUMMARY/PARCEL_SUMMARY_DETAIL/ParcelsLegalDescription', data?.subject?.legalDescription);
  if (data?.subject?.parcelId) {
    const identification = ensure(subject, 'PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION');
    identification.attrs.ParcelIdentificationType = 'AssessorUnformattedIdentifier';
    writePath(identification, 'ParcelIdentifier', data.subject.parcelId);
  }

  writePath(subject, 'PROPERTY_DETAIL/PropertyType', data?.subject?.propertyType);
  writeNumber(subject, 'PROPERTY_DETAIL/PropertyUnitCount', data?.subject?.unitCount);

  const condo = data?.subject?.condo || {};
  const hasCondo = [condo.projectName, condo.hoaDues, condo.hoaPeriod, condo.unitsInProject, condo.projectPhase].some(
    (value) => value !== null && value !== undefined && value !== ''
  );
  if (hasCondo) {
    const projectDetail = ensure(subject, 'PROJECT/PROJECT_DETAIL');
    writePath(projectDetail, 'ProjectName', condo.projectName);
    writeNumber(projectDetail, 'ProjectDwellingUnitCount', condo.unitsInProject);
    writeNumber(projectDetail, 'HomeownersAssociationDuesAmount', condo.hoaDues);
    writePath(projectDetail, 'HomeownersAssociationDuesPeriodType', condo.hoaPeriod);
    writePath(projectDetail, 'ProjectPhaseIdentifier', condo.projectPhase);
  }

  writeNumber(subject, 'SITE/SITE_SIZE_LAYOUT/LotSizeAreaMeasure', data?.site?.areaSqFt);
  writePath(subject, 'SITE/SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningClassificationIdentifier', data?.site?.zoningCode);
  writePath(subject, 'SITE/SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningComplianceType', data?.site?.zoningCompliance);

  writePath(subject, 'NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/NeighborhoodName', data?.neighborhood?.name);
  writePath(subject, 'NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/PropertyNeighborhoodLocationType', data?.neighborhood?.locationType);
  writePath(subject, 'NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/BuiltUpRangeType', data?.neighborhood?.builtUp);
  writePath(
    subject,
    'NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/PropertyValueTrendType',
    data?.neighborhood?.propertyValuesTrend
  );

  const marketTrend = data?.neighborhood?.marketTrend || {};
  if (marketTrend.months !== null && marketTrend.months !== undefined) {
    writeNumber(subject, 'MARKET/MARKET_DETAIL/MarketInventoryLookbackMonthsCount', marketTrend.months);
  }

  writePath(subject, 'PROPERTY_DETAIL/OverallQualityRatingCode', data?.improvements?.overallQuality);
  writePath(subject, 'PROPERTY_DETAIL/OverallConditionRatingCode', data?.improvements?.overallCondition);

  const structures = Array.isArray(data?.improvements?.structures) ? data.improvements.structures : [];
  structures.forEach((structure, index) => {
    const improvement = ensure(subject, `IMPROVEMENTS/IMPROVEMENT[${index}]`);
    const unit = ensure(improvement, 'PROPERTY_UNITS/PROPERTY_UNIT');
    const unitDetail = ensure(unit, 'PROPERTY_UNIT_DETAIL');
    const isAdu = structure?.structureType === 'ADU';

    writePath(
      ensure(improvement, 'IMPROVEMENT_DETAIL'),
      'ImprovementType',
      isAdu ? 'Dwelling' : structure?.structureType === 'PrimaryDwelling' ? 'Dwelling' : structure?.structureType
    );
    writePath(ensure(improvement, 'IMPROVEMENT_DETAIL'), 'PropertyStructureBuiltYear', structure?.yearBuilt);
    writeNumber(unit, 'PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure', structure?.glaSqFt);
    writePath(unitDetail, 'AccessoryDwellingUnitIndicator', String(isAdu));
    writePath(unitDetail, 'BedroomCount', structure?.bedrooms);
    writePath(unitDetail, 'RoomCount', structure?.totalRooms);
    writePath(unitDetail, 'InteriorConditionRatingCode', structure?.conditionRating);
    writePath(unitDetail, 'InteriorQualityRatingCode', structure?.qualityRating);
    if (structure?.bathrooms !== null && structure?.bathrooms !== undefined && structure.bathrooms !== '') {
      const full = Math.floor(Number(structure.bathrooms));
      const half = Number(structure.bathrooms) - full >= 0.5 ? 1 : 0;
      writePath(unitDetail, 'FullBathroomCount', String(full));
      if (half) writePath(unitDetail, 'HalfBathroomCount', String(half));
    }

    if (index === 0) {
      const manufactured = data?.subject?.manufactured || {};
      const hasManufactured = [
        manufactured.hudTag,
        manufactured.serialNumber,
        manufactured.titleNumber,
        manufactured.foundationType
      ].some((value) => value !== null && value !== undefined && value !== '');
      if (hasManufactured) {
        const detail = ensure(improvement, 'MANUFACTURED_HOME/MANUFACTURED_HOME_DETAIL');
        writePath(detail, 'ManufacturedHomeHUDTagIdentifier', manufactured.hudTag);
        writePath(detail, 'ManufacturedHomeSerialNumberIdentifier', manufactured.serialNumber);
        writePath(detail, 'ManufacturedHomeTitleIdentifier', manufactured.titleNumber);
        writePath(detail, 'ManufacturedHomeFoundationType', manufactured.foundationType);
      }
    }
  });

  const rentSchedule = Array.isArray(data?.subject?.rentSchedule) ? data.subject.rentSchedule : [];
  rentSchedule.forEach((entry, index) => {
    const unitDetail = ensure(
      subject,
      `IMPROVEMENTS/IMPROVEMENT[0]/PROPERTY_UNITS/PROPERTY_UNIT[${index}]/PROPERTY_UNIT_DETAIL`
    );
    writePath(unitDetail, 'UnitIdentifier', entry?.unit);
    writeNumber(unitDetail, 'MonthlyRentAmount', entry?.monthlyRent);
    writePath(unitDetail, 'LeaseTerm', entry?.leaseTerm);
  });

  const primaryDefects = structures[0]?.defects || [];
  primaryDefects.forEach((defect, index) => {
    const node = ensure(subject, `PROPERTY_DEFECT/DEFECTS/DEFECT[${index}]`);
    const detail = ensure(node, 'DEFECT_DETAIL');
    writePath(detail, 'DefectComponentLabelType', defect?.component);
    writePath(detail, 'DefectItemDescription', defect?.description);
    writePath(detail, 'DefectItemAffectsSoundnessStructuralIntegrityIndicator', String(defect?.severity === 'Structural'));
    writeNumber(detail, 'DefectItemEstimatedCostToRepairAmount', defect?.costToRepair);
  });

  if (data?.assignment?.contract?.salePrice !== null && data?.assignment?.contract?.salePrice !== undefined) {
    const contractDetail = ensure(subject, 'SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL');
    writePath(contractDetail, 'SalesContractAmount', data.assignment.contract.salePrice);
    writePath(contractDetail, 'SalesContractDate', data.assignment.contract.contractDate);
    if (data.assignment.contract.isArmLength !== null && data.assignment.contract.isArmLength !== undefined) {
      writePath(contractDetail, 'ArmsLengthIndicator', String(data.assignment.contract.isArmLength));
    }
    if (data.assignment.contract.concessionAmount !== null && data.assignment.contract.concessionAmount !== undefined) {
      writePath(contractDetail, 'TotalSalesConcessionAmount', data.assignment.contract.concessionAmount);
    }
  }

  // Comparables are sibling PROPERTY nodes with ValuationUseType SalesComparable.
  const comparables = Array.isArray(data?.salesComparison?.comparables) ? data.salesComparison.comparables : [];
  comparables.forEach((comparable, index) => {
    const property = ensure(analysis, `PROPERTIES/PROPERTY[${index + 1}]`);
    property.attrs.ValuationUseType = 'SalesComparable';
    property.attrs['xlink:label'] = `PROPERTY_SALESCOMP${index + 1}`;
    writePath(property, 'ADDRESS/AddressLineText', comparable?.address?.street);
    writePath(property, 'ADDRESS/CityName', comparable?.address?.city);
    writePath(property, 'ADDRESS/StateCode', comparable?.address?.state);
    writePath(property, 'ADDRESS/PostalCode', comparable?.address?.zip);
    const unitDetail = ensure(property, 'PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL');
    writeNumber(
      property,
      'PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure',
      comparable?.glaSqFt
    );
    writeNumber(
      property,
      'PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitFinishedBelowGradeAreaMeasure',
      comparable?.basementFinishedSqFt
    );
    writePath(unitDetail, 'InteriorConditionRatingCode', comparable?.condition);
    writePath(unitDetail, 'InteriorQualityRatingCode', comparable?.quality);
    writeNumber(unitDetail, 'BedroomCount', comparable?.bedrooms);
    writeNumber(unitDetail, 'GarageCarportCount', comparable?.garageSpaces);
    if (comparable?.bathrooms !== null && comparable?.bathrooms !== undefined && comparable.bathrooms !== '') {
      const full = Math.floor(Number(comparable.bathrooms));
      const half = Number(comparable.bathrooms) - full >= 0.5 ? 1 : 0;
      writePath(unitDetail, 'FullBathroomCount', String(full));
      if (half) writePath(unitDetail, 'HalfBathroomCount', String(half));
    }
    writeNumber(
      property,
      'IMPROVEMENTS/IMPROVEMENT/IMPROVEMENT_DETAIL/PropertyStructureBuiltYear',
      comparable?.yearBuilt
    );
    writeNumber(property, 'SITE/SITE_SIZE_LAYOUT/LotSizeAreaMeasure', comparable?.lotSizeSqFt);
    writePath(property, 'SITE/SITE_VIEWS/SITE_VIEW/ViewType', comparable?.view);

    const sale = ensure(property, 'SALES_HISTORIES/SALES_HISTORY');
    writePath(sale, 'OwnershipTransferTransactionType', comparable?.saleType);
    writeNumber(sale, 'OwnershipTransferTransactionAmount', comparable?.salePrice);
    writePath(sale, 'OwnershipTransferDate', comparable?.saleDate);

    const detail = ensure(property, 'COMPARABLE/COMPARABLE_DETAIL');
    writePath(detail, 'PropertyOrdinalNumber', comparable?.index ?? index + 1);
    writeNumber(detail, 'SalePriceNetTotalAdjustmentAmount', comparable?.netAdjustment);
    writeNumber(detail, 'AdjustedSalesPriceAmount', comparable?.adjustedSalePrice);
    writeNumber(detail, 'ProximityToSubjectDistanceLinearMeasure', comparable?.proximityMiles);
    writePath(detail, 'ComparableWeightType', comparable?.weight);
    writePath(detail, 'PropertyLocationType', comparable?.location);
  });

  // Parties.
  const writeParty = (role, build) => {
    const party = makeElement('PARTY');
    party.children.push(makeElement('ROLES', {}, '', [makeElement('ROLE', {}, '', [makeElement('ROLE_DETAIL', {}, '', [makeElement('PartyRoleType', {}, role)])])]));
    build(party);
    ensure(root, 'DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/DEAL_SETS/DEAL_SET/DEALS/DEAL/SERVICES/SERVICE/PARTIES').children.push(party);
  };

  if (data?.assignment?.lenderName) {
    writeParty('Lender', (party) => {
      const entity = ensure(party, 'LEGAL_ENTITY/LEGAL_ENTITY_DETAIL');
      writePath(entity, 'FullName', data.assignment.lenderName);
      if (data.assignment.lenderAddress) {
        const address = ensure(party, 'ADDRESSES/ADDRESS');
        writePath(address, 'AddressLineText', data.assignment.lenderAddress);
      }
    });
  }

  if (data?.assignment?.amcName) {
    writeParty('ManagementCompany', (party) => {
      writePath(ensure(party, 'LEGAL_ENTITY/LEGAL_ENTITY_DETAIL'), 'FullName', data.assignment.amcName);
    });
  }

  if (data?.assignment?.appraiser?.name || data?.assignment?.appraiser?.licenseId) {
    writeParty('Appraiser', (party) => {
      const name = String(data.assignment.appraiser?.name || '').trim();
      if (name) {
        const parts = name.split(/\s+/);
        const first = parts.length > 1 ? parts[0] : '';
        const last = parts.length > 1 ? parts.slice(1).join(' ') : name;
        const individual = ensure(party, 'INDIVIDUAL/NAME');
        writePath(individual, 'FirstName', first);
        writePath(individual, 'LastName', last);
      }
      const license = ensure(party, 'ROLES/ROLE/LICENSES/LICENSE/LICENSE_DETAIL');
      writePath(license, 'LicenseIdentifier', data.assignment.appraiser?.licenseId);
      writePath(license, 'LicenseIssuingAuthorityStateCode', data.assignment.appraiser?.state);
      if (data.assignment.appraiser?.licenseType) {
        const appraiserLicense = ensure(party, 'ROLES/ROLE/APPRAISER_LICENSE');
        writePath(appraiserLicense, 'AppraiserLicenseType', data.assignment.appraiser.licenseType);
      }
      if (data.assignment.appraiser?.companyName) {
        writePath(ensure(party, 'ROLES/ROLE/APPRAISER/APPRAISER_DETAIL'), 'AppraiserCompanyName', data.assignment.appraiser.companyName);
      }
    });
  }

  for (const borrower of Array.isArray(data?.assignment?.borrowerNames) ? data.assignment.borrowerNames : []) {
    writeParty('Borrower', (party) => {
      writePath(ensure(party, 'INDIVIDUAL/NAME'), 'FullName', borrower);
    });
  }

  // Valuation report level fields.
  const valuationReport = ensure(analysis, 'VALUATION_REPORT');
  writePath(ensure(valuationReport, 'VALUATION_REPORT_DETAIL'), 'AppraiserFileIdentifier', data?.metadata?.appraisalId);

  // The approaches and reconciliation are URAR sections. An update or
  // completion report keeps its own VALUATION_UPDATE or VALUATION_COMPLETION
  // block, which is carried through unmappedFields.
  if (report.formType === 'URAR') {
    const approachDetail = ensure(valuationReport, 'APPROACH_TO_VALUE/SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL');
    writePath(approachDetail, 'SalesComparisonCommentDescription', data?.salesComparison?.comments);
    writeNumber(approachDetail, 'ValueIndicatedBySalesComparisonAmount', data?.reconciliation?.salesComparisonValue);
    if (data?.reconciliation?.costApproachValue !== null && data?.reconciliation?.costApproachValue !== undefined) {
      writeNumber(
        ensure(valuationReport, 'APPROACH_TO_VALUE/COST_APPROACH/COST_APPROACH_DETAIL'),
        'ValueIndicatedByCostApproachAmount',
        data.reconciliation.costApproachValue
      );
    }
    if (data?.reconciliation?.incomeApproachValue !== null && data?.reconciliation?.incomeApproachValue !== undefined) {
      writeNumber(
        ensure(valuationReport, 'APPROACH_TO_VALUE/INCOME_APPROACH/INCOME_APPROACH_DETAIL'),
        'ValueIndicatedByIncomeApproachAmount',
        data.reconciliation.incomeApproachValue
      );
    }

    const reconciliation = ensure(valuationReport, 'VALUATION_RECONCILIATION');
    const summaryDetail = ensure(reconciliation, 'VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL');
    writeNumber(summaryDetail, 'OpinionOfValueAmount', data?.reconciliation?.indicatedValue);
    writePath(summaryDetail, 'AppraisalReportEffectiveDate', data?.metadata?.effectiveDate);
    writePath(summaryDetail, 'PropertyAsIsConditionRatingCode', data?.reconciliation?.asIsCondition);
    writePath(reconciliation, 'VALUATION_RECONCILIATION_DETAIL/ValuationReconciliationSummaryCommentDescription', data?.reconciliation?.finalComments);
  }

  const addenda = Array.isArray(data?.addenda) ? data.addenda : [];
  const spilledAddenda = [];
  if (addenda.length) {
    const collection = ensure(valuationReport, 'VALUATION_COMMENTARIES');
    for (const addendum of addenda) {
      const commentary = makeElement('VALUATION_COMMENTARY');
      collection.children.push(commentary);
      writePath(commentary, 'ValuationAnalysisCategoryType', addendum?.title || 'General Addendum');
      writePath(commentary, 'ValuationCommentText', addendum?.text);
    }
  }

  // Report date lives on the document signature.
  writePath(
    root,
    'DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/SIGNATORIES/SIGNATORY/EXECUTION/EXECUTION_DETAIL/ExecutionDate',
    data?.metadata?.reportDate
  );
  const documentType =
    report.formType === 'AppraisalUpdate'
      ? 'ValuationUpdate'
      : report.formType === 'CompletionReport'
        ? 'ValuationCompletion'
        : 'AppraisalReport';
  writePath(
    root,
    'DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/DOCUMENT_CLASSIFICATION/DOCUMENT_CLASSES/DOCUMENT_CLASS/DocumentType',
    documentType
  );

  // A 2.6 1004D keeps its update or completion narrative in APPRAISAL_UPDATE.
  // Map the comment and effective date into the 3.6 update/completion block.
  const mappedSourcePaths = new Set();
  const sourceUpdateFields = (Array.isArray(data?.unmappedFields) ? data.unmappedFields : []).filter(
    (field) => field?.format === '2.6' && field.path?.startsWith('APPRAISAL_UPDATE@')
  );
  if (
    sourceUpdateFields.length &&
    (report.formType === 'AppraisalUpdate' || report.formType === 'CompletionReport')
  ) {
    const isCompletion = report.formType === 'CompletionReport';
    const block = ensure(valuationReport, isCompletion ? 'VALUATION_COMPLETION' : 'VALUATION_UPDATE');
    const detail = isCompletion ? ensure(block, 'VALUATION_COMPLETION_DETAIL') : block;
    const comment = sourceUpdateFields.find((field) =>
      isCompletion
        ? field.path === 'APPRAISAL_UPDATE@AppraisalCompletionCertificateComment'
        : field.path === 'APPRAISAL_UPDATE@AppraisalUpdateComment'
    );
    if (comment?.value) {
      writePath(
        detail,
        isCompletion ? 'AppraisalCompletionCommentText' : 'AppraisalUpdateCommentDescription',
        comment.value
      );
      mappedSourcePaths.add(comment.path);
    }
    if (data?.metadata?.effectiveDate) {
      writePath(
        detail,
        isCompletion ? 'AppraisalCompletionReportEffectiveDate' : 'AppraisalUpdateReportEffectiveDate',
        data.metadata.effectiveDate
      );
    }
  }

  // Put back everything the parser could not map.
  let restored = 0;
  const fromOtherFormats = [];
  for (const field of Array.isArray(data?.unmappedFields) ? data.unmappedFields : []) {
    if (!field || !field.path) continue;
    // Older MISMO 3.x paths sit in the same containers as 3.6, so they can be
    // restored at their recorded path. Only 2.6 and other formats spill.
    if (field.format && field.format !== '3.6' && !/^3\.[0-5]$/.test(field.format)) {
      if (!mappedSourcePaths.has(field.path)) fromOtherFormats.push(field);
      continue;
    }
    if (writePath(analysis, field.path, field.value)) restored += 1;
    else {
      addDropped(report, {
        sourcePath: field.path,
        reason: 'Unmapped 3.6 field could not be rebuilt at its recorded path',
        value: field.value
      });
    }
  }
  if (restored) addNote(report, `Restored ${restored} unmapped source field(s) at their original paths.`);

  // Market inventories are appended after the restore so a restored
  // PendingSales entry cannot overwrite the derived ActiveListings or
  // TotalSales entry. The parser reads them by type, not by index.
  if (
    (marketTrend.activeListings !== null && marketTrend.activeListings !== undefined) ||
    (marketTrend.totalSales !== null && marketTrend.totalSales !== undefined)
  ) {
    const inventories = ensure(subject, 'MARKET/MARKET_INVENTORIES');
    const existingTypes = new Set(
      getChildren(inventories, 'MARKET_INVENTORY').map((inventory) => childText(inventory, 'MarketInventoryType'))
    );
    if (marketTrend.activeListings !== null && marketTrend.activeListings !== undefined && !existingTypes.has('ActiveListings')) {
      const active = makeElement('MARKET_INVENTORY');
      inventories.children.push(active);
      writePath(active, 'MarketInventoryType', 'ActiveListings');
      writeNumber(active, 'MarketInventoryCount', marketTrend.activeListings);
      writeNumber(active, 'MarketInventoryMedianDaysOnMarketCount', marketTrend.daysOnMarket);
    }
    if (marketTrend.totalSales !== null && marketTrend.totalSales !== undefined && !existingTypes.has('TotalSales')) {
      const total = makeElement('MARKET_INVENTORY');
      inventories.children.push(total);
      writePath(total, 'MarketInventoryType', 'TotalSales');
      writeNumber(total, 'MarketInventoryCount', marketTrend.totalSales);
      writeNumber(total, 'MarketInventoryMedianPriceAmount', marketTrend.medianSalePrice);
    }
  }

  // Comparable data sources: write the DATA_SOURCE entries and the arcs after
  // the unmapped restore, so restored paths cannot overwrite them.
  const responsePath = UAD36_ANALYSIS_PATH.replace(/\/VALUATION_ANALYSIS$/, '');
  const sourcedComparables = comparables.filter(
    (comparable) => comparable?.dataSource || comparable?.verificationSource
  );
  if (sourcedComparables.length > 0) {
    let dataSources = getChild(analysis, 'DATA_SOURCES');
    if (!dataSources) {
      dataSources = makeElement('DATA_SOURCES');
      analysis.children.unshift(dataSources);
    }
    const relationships = ensure(root, `${responsePath}/RELATIONSHIPS`);
    const addSource = (comparable, index, type, suffix) => {
      if (!type) return;
      const label = `DATA_SOURCE_Comp${index + 1}_${suffix}`;
      const source = makeElement('DATA_SOURCE');
      source.attrs['xlink:label'] = label;
      dataSources.children.push(source);
      writePath(source, 'DataSourceType', type);
      const relationship = makeElement('RELATIONSHIP');
      relationship.attrs['xlink:arcrole'] =
        'urn:fdc:mismo.org:2009:residential/DATA_SOURCE_IsDataSourceFor_PROPERTY';
      relationship.attrs['xlink:from'] = label;
      relationship.attrs['xlink:to'] = `PROPERTY_SALESCOMP${index + 1}`;
      relationships.children.push(relationship);
    };
    comparables.forEach((comparable, index) => {
      addSource(comparable, index, comparable?.dataSource, 'DataSource');
      addSource(comparable, index, comparable?.verificationSource, 'Verification');
    });
  }

  // Other relationship arcs (signatory, defect) are kept as-is.
  const extraRelationships = Array.isArray(data?.relationships) ? data.relationships : [];
  if (extraRelationships.length > 0) {
    const relationships = ensure(root, `${responsePath}/RELATIONSHIPS`);
    for (const relationship of extraRelationships) {
      const element = makeElement('RELATIONSHIP');
      element.attrs['xlink:arcrole'] = relationship.arcrole;
      element.attrs['xlink:from'] = relationship.from;
      element.attrs['xlink:to'] = relationship.to;
      relationships.children.push(element);
    }
  }

  if (fromOtherFormats.length && options.spilloverToAddendum !== false) {
    const text = formatSpilloverText(fromOtherFormats);
    if (text) {
      const collection = ensure(valuationReport, 'VALUATION_COMMENTARIES');
      const commentary = makeElement('VALUATION_COMMENTARY');
      collection.children.push(commentary);
      writePath(commentary, 'ValuationAnalysisCategoryType', 'OtherSources');
      writePath(commentary, 'ValuationCommentText', text);
      addCombined(report, {
        sourcePaths: fromOtherFormats.map((field) => field.path),
        targetPath: 'VALUATION_REPORT/VALUATION_COMMENTARIES/VALUATION_COMMENTARY',
        strategy: 'addendum',
        note: `${fromOtherFormats.length} source-format field(s) had no 3.6 data point and were appended as a commentary`
      });
    }
  } else if (fromOtherFormats.length) {
    for (const field of fromOtherFormats) {
      addDropped(report, {
        sourcePath: field.path,
        reason: 'No 3.6 representation and spillover disabled',
        value: field.value
      });
    }
  }

  // Required targets that the record left blank. Paths are model paths, the
  // same shape the documented contract uses for `missing`.
  if (!data?.subject?.address?.street) {
    addMissing(report, { targetPath: 'subject.address.street' });
  }
  if (data?.reconciliation?.indicatedValue === null || data?.reconciliation?.indicatedValue === undefined) {
    addMissing(report, { targetPath: 'reconciliation.indicatedValue', severity: 'error' });
  }

  const attachments = Array.isArray(options.attachments) ? options.attachments : [];
  const xml = buildXml(root);
  // UAD 3.6 delivers documents as separate files, so an attachment that has no
  // placeholder in the tree cannot be embedded. Say so instead of losing it.
  const unembedded = attachments.filter(
    (attachment) => attachment?.placeholder && !xml.includes(attachment.placeholder)
  );
  if (unembedded.length) {
    addNote(
      report,
      `${unembedded.length} attachment(s) were not embedded in the 3.6 output; UAD 3.6 delivers documents as separate files. They remain in attachments[].`
    );
  }

  const outXml = rehydrateBase64(xml, attachments);
  finalizeReport(report);
  logger.info(`UAD 3.6 composed: ${report.message}`);
  if (report.combined.length) {
    logger.debug(`spilled: ${report.combined.map((entry) => entry.sourcePaths.join(', ')).join(' | ')}`);
  }
  return { xml: outXml, report };
}
