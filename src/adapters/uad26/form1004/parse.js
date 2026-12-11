/**
 * UAD 2.6 Form 1004 parser: MISMO node tree -> canonical Uad36Record.
 *
 * UAD 2.6 keeps domain values in attributes, so most reads are `@attr` paths.
 * Fields this vertical slice does not map are captured in `unmappedFields`
 * with their 2.6 path, so nothing is lost when the file is composed again or
 * converted to 3.6.
 */
import {
  attrOf,
  collectUnmappedFields,
  findElements,
  getChild,
  getChildren,
  parseXml,
  readPath,
  splitPath,
  stripBase64,
  textOf
} from '../../../xml/codec.js';
import { createComparable, createUad36Record } from '../../../model/uad36.js';
import { createReport } from '../../../model/report.js';
import { createLogger } from '../../../utils/logger.js';
import {
  BUILT_UP_26_TO_36,
  COMPARISON_DETAIL_PATH,
  COMPARISON_LOCATION_DETAIL_PATH,
  COMPARISON_VIEW_DETAIL_PATH,
  PATHS,
  PROPERTY_TYPE_26_TO_36,
  PROPERTY_TYPE_PATH,
  fromShortDate,
  parseBathroomCount
} from './mapping.js';
import { FORMS, formByCode } from '../forms.js';

const SEGMENT_RE = /^([^[\]]+)(?:\[(\d+)\])?$/;

function childAt(node, segment) {
  if (!node || !node.children) return null;
  const m = SEGMENT_RE.exec(segment);
  if (!m) return null;
  const index = m[2] === undefined ? 0 : Number(m[2]);
  return node.children.filter((child) => child.name === m[1])[index] || null;
}

/**
 * Read a path and mark every element on it as consumed. Attribute reads are
 * remembered per node so only the attributes this slice maps are hidden.
 */
function read(base, path, consumed, consumedAttributes) {
  const { segments, attribute } = splitPath(path);
  let current = base;
  const chain = [];
  for (const segment of segments) {
    current = childAt(current, segment);
    if (!current) return '';
    chain.push(current);
  }
  if (attribute) {
    // Mark the ancestors, not the element itself: its other attributes are
    // still candidates for unmapped capture.
    for (const node of chain.slice(0, -1)) consumed.add(node);
    const set = consumedAttributes.get(current) || new Set();
    set.add(attribute);
    consumedAttributes.set(current, set);
    return attrOf(current, attribute);
  }
  for (const node of chain) consumed.add(node);
  return textOf(current);
}

function toNumber(value) {
  if (value === null || value === undefined) return null;
  const text = String(value).replace(/[^0-9.\-]/g, '');
  if (text === '' || text === '-' || text === '.') return null;
  const parsed = Number(text);
  return Number.isFinite(parsed) ? parsed : null;
}

function toBoolean(value) {
  if (value === 'true' || value === 'Y' || value === 'Yes') return true;
  if (value === 'false' || value === 'N' || value === 'No') return false;
  return null;
}

/** First non-empty of several candidate paths. */
function readFirst(base, paths, consumed, consumedAttributes) {
  for (const path of paths) {
    const value = read(base, path, consumed, consumedAttributes);
    if (value) return value;
  }
  return '';
}

export function isUad26Xml(xml) {
  return /<VALUATION_RESPONSE[\s>]/.test(String(xml || ''));
}

/**
 * Parse UAD 2.6 Form 1004 XML.
 * @param {string} xml
 * @param {{ debug?: boolean, silent?: boolean, minBase64Length?: number }} [options]
 */
export function parseUad26(xml, options = {}) {
  const logger = createLogger('parse', options);
  const { xml: cleanXml, attachments } = stripBase64(xml, options);
  const { root } = parseXml(cleanXml);
  if (root.name !== 'VALUATION_RESPONSE') {
    throw new Error(`uad.js: expected a UAD 2.6 VALUATION_RESPONSE root, found <${root.name}>.`);
  }

  const report = createReport({ sourceFormat: '2.6' });
  const consumed = new Set();
  const consumedAttributes = new Map();
  const readRoot = (path) => read(root, path, consumed, consumedAttributes);

  // ---- metadata -----------------------------------------------------------
  const formCode = readRoot(`${PATHS.report}@AppraisalFormType`);
  const form = formByCode(formCode) || FORMS['1004'];
  const data = createUad36Record({ metadata: { sourceFormat: '2.6', formType: form.formType } });
  if (formCode && formCode !== form.formTypeCode) {
    // Keep the original code so compose can refuse a form the library does not
    // support instead of writing it back as a 1004.
    data.metadata.sourceFormCode = formCode;
    report.notes.push(`Source declares AppraisalFormType "${formCode}"; parsed with the ${form.formType} adapter.`);
  }
  readRoot('REPORT/FORM@AppraisalReportContentName');
  data.metadata.appraisalId = readRoot(`${PATHS.report}@AppraiserAdditionalFileIdentifier`);
  data.metadata.reportDate = readRoot(`${PATHS.report}@AppraiserReportSignedDate`);
  data.metadata.effectiveDate = readRoot(`${PATHS.valuation}@AppraisalEffectiveDate`);

  // ---- assignment ---------------------------------------------------------
  data.assignment.lenderName = readRoot(`${PATHS.lender}@_UnparsedName`);
  data.assignment.lenderAddress = readRoot(`${PATHS.lender}@AppraisalFormsUnparsedAddress`);
  data.assignment.amcName = readRoot(`${PATHS.amc}@GSEManagementCompanyName`);
  data.assignment.appraiser.name = readRoot(`${PATHS.appraiser}@_Name`);
  data.assignment.appraiser.licenseId = readRoot(`${PATHS.appraiserLicense}@_Identifier`);
  data.assignment.appraiser.licenseType = readRoot(`${PATHS.appraiserLicense}@_Type`);
  data.assignment.appraiser.state = readRoot(`${PATHS.appraiserLicense}@_State`);

  const borrowerName = readRoot(`${PATHS.borrowerName}@GSEBorrowerName`);
  if (borrowerName) data.assignment.borrowerNames.push(borrowerName);

  // ---- subject ------------------------------------------------------------
  data.subject.address.street = readRoot(`${PATHS.property}@_StreetAddress`);
  data.subject.address.unit = readRoot(`${PATHS.property}@_StreetAddress2`);
  data.subject.address.city = readRoot(`${PATHS.property}@_City`);
  data.subject.address.state = readRoot(`${PATHS.property}@_State`);
  data.subject.address.zip = readRoot(`${PATHS.property}@_PostalCode`);
  data.subject.address.county = readRoot(`${PATHS.property}@_County`);
  readRoot(`${PATHS.legalDescription}@_Type`);
  readRoot(`${PATHS.legalDescription}@_TypeOtherDescription`);
  data.subject.legalDescription = readRoot(`${PATHS.legalDescription}@_TextDescription`);
  data.subject.parcelId = readRoot(`${PATHS.parcel}@GSEAssessorsParcelIdentifier`);
  const propertyType26 = readRoot(`${PROPERTY_TYPE_PATH}@GSE_PropertyType`);
  const propertyTypeMap = form.propertyTypeMap26 || PROPERTY_TYPE_26_TO_36;
  data.subject.propertyType = propertyTypeMap[propertyType26] || propertyType26;
  if (!data.subject.propertyType && readRoot(`${PROPERTY_TYPE_PATH}@GSE_PUDIndicator`) === 'Y') {
    data.subject.propertyType = 'PUD';
  }

  const project = getChild(getChild(root, 'PROPERTY'), 'PROJECT');
  if (project) {
    data.subject.condo.projectName = read(project, '@_Name', consumed, consumedAttributes);
    data.subject.condo.hoaDues = toNumber(
      read(project, '@_HomeownersAssociationDuesAmount', consumed, consumedAttributes)
    );
    data.subject.condo.hoaPeriod = read(project, '@_HomeownersAssociationDuesPeriodType', consumed, consumedAttributes);
    data.subject.condo.unitsInProject = toNumber(
      read(project, '@_ProjectDwellingUnitCount', consumed, consumedAttributes)
    );
    data.subject.condo.projectPhase = read(project, '@_ProjectPhaseIdentifier', consumed, consumedAttributes);
  }

  data.assignment.contract.salePrice = toNumber(readRoot(`${PATHS.salesContract}@_Amount`));
  data.assignment.contract.contractDate = readRoot(`${PATHS.salesContract}@_Date`);
  data.assignment.contract.isArmLength = toBoolean(readRoot(`${PATHS.salesContract}@_ArmsLengthIndicator`));

  data.site.areaDescription = readRoot(`${PATHS.site}@_AreaDescription`);
  data.site.areaSqFt = toNumber(data.site.areaDescription);
  data.site.zoningCode = readRoot(`${PATHS.site}@_ZoningClassificationIdentifier`);
  data.site.zoningCompliance = readRoot(`${PATHS.site}@_ZoningComplianceType`);

  data.neighborhood.name = readRoot(`${PATHS.neighborhood}@_Name`);
  data.neighborhood.locationType = readRoot(`${PATHS.neighborhood}@PropertyNeighborhoodLocationType`);
  data.neighborhood.builtUp = BUILT_UP_26_TO_36[readRoot(`${PATHS.neighborhood}@_BuiltupRangeType`)] || '';
  data.neighborhood.propertyValuesTrend = readRoot(`${PATHS.neighborhood}@_PropertyValueTrendType`);

  const structure = getChild(getChild(root, 'PROPERTY'), 'STRUCTURE');
  const subjectGrid = findElements(root, 'COMPARABLE_SALE').find(
    (node) => attrOf(node, 'PropertySequenceIdentifier') === '0'
  );
  if (subjectGrid) consumed.add(subjectGrid);

  const conditionPaths = [
    `${COMPARISON_DETAIL_PATH}@GSEOverallConditionType`,
    'COMPARISON_DETAIL@GSEOverallConditionType'
  ];
  const qualityPaths = [
    `${COMPARISON_DETAIL_PATH}@GSEQualityOfConstructionRatingType`,
    'COMPARISON_DETAIL@GSEQualityOfConstructionRatingType'
  ];

  const subjectCondition = subjectGrid ? readFirst(subjectGrid, conditionPaths, consumed, consumedAttributes) : '';
  const subjectQuality = subjectGrid ? readFirst(subjectGrid, qualityPaths, consumed, consumedAttributes) : '';
  data.improvements.overallQuality = subjectQuality;
  data.improvements.overallCondition = subjectCondition;

  data.improvements.structures.push({
    structureType: 'PrimaryDwelling',
    yearBuilt: toNumber(read(structure, '@PropertyStructureBuiltYear', consumed, consumedAttributes)),
    glaSqFt: toNumber(read(structure, '@GrossLivingAreaSquareFeetCount', consumed, consumedAttributes)),
    totalRooms: toNumber(read(structure, '@TotalRoomCount', consumed, consumedAttributes)),
    bedrooms: toNumber(read(structure, '@TotalBedroomCount', consumed, consumedAttributes)),
    bathrooms: parseBathroomCount(read(structure, '@TotalBathroomCount', consumed, consumedAttributes)),
    conditionRating: subjectCondition,
    qualityRating: subjectQuality,
    defects: []
  });

  // ---- comparables --------------------------------------------------------
  for (const comparable of findElements(root, 'COMPARABLE_SALE')) {
    const sequence = attrOf(comparable, 'PropertySequenceIdentifier');
    if (!sequence || sequence === '0') continue;
    const address = getChild(comparable, 'ADDRESS');
    if (address) consumed.add(address);
    const fullBaths = toNumber(
      read(comparable, `${COMPARISON_DETAIL_PATH}@GSEFullBathroomCount`, consumed, consumedAttributes)
    );
    const halfBaths = toNumber(
      read(comparable, `${COMPARISON_DETAIL_PATH}@GSEHalfBathroomCount`, consumed, consumedAttributes)
    );
    data.salesComparison.comparables.push(createComparable({
      index: Number(sequence),
      address: {
        street: attrOf(address, '_StreetAddress'),
        city: attrOf(address, '_City'),
        state: attrOf(address, '_State'),
        zip: attrOf(address, '_PostalCode')
      },
      salePrice: toNumber(attrOf(comparable, 'PropertySalesAmount')),
      saleDate: fromShortDate(
        readFirst(
          comparable,
          [
            'COMPARISON_DATE_EXTENSION/COMPARISON_DATE_EXTENSION_SECTION/COMPARISON_DATE_EXTENSION_SECTION_DATA/OFFERING_DISPOSITION@GSEShortDateDescription',
            'COMPARISON_DATE_EXTENSION_SECTION_DATA/OFFERING_DISPOSITION@GSEShortDateDescription'
          ],
          consumed,
          consumedAttributes
        )
      ),
      glaSqFt: toNumber(read(comparable, 'STRUCTURE@GrossLivingAreaSquareFeetCount', consumed, consumedAttributes)),
      condition: readFirst(comparable, conditionPaths, consumed, consumedAttributes),
      quality: readFirst(comparable, qualityPaths, consumed, consumedAttributes),
      netAdjustment: toNumber(attrOf(comparable, 'SalePriceTotalAdjustmentAmount')),
      adjustedSalePrice: toNumber(attrOf(comparable, 'AdjustedSalesPriceAmount')),
      saleType: read(comparable, `${COMPARISON_DETAIL_PATH}@GSESaleType`, consumed, consumedAttributes),
      bedrooms: toNumber(
        read(comparable, `${COMPARISON_DETAIL_PATH}@GSEBedroomCount`, consumed, consumedAttributes)
      ),
      bathrooms: fullBaths === null && halfBaths === null ? null : (fullBaths || 0) + (halfBaths || 0) * 0.5,
      yearBuilt: toNumber(
        read(comparable, `${COMPARISON_DETAIL_PATH}@GSEYearBuilt`, consumed, consumedAttributes)
      ),
      lotSizeSqFt: toNumber(
        read(comparable, `${COMPARISON_DETAIL_PATH}@GSELotSizeArea`, consumed, consumedAttributes)
      ),
      garageSpaces: toNumber(
        read(comparable, `${COMPARISON_DETAIL_PATH}@GSEGarageCarportCount`, consumed, consumedAttributes)
      ),
      basementFinishedSqFt: toNumber(
        read(comparable, `${COMPARISON_DETAIL_PATH}@GSEBasementFinishedArea`, consumed, consumedAttributes)
      ),
      view: read(comparable, `${COMPARISON_VIEW_DETAIL_PATH}@GSEViewType`, consumed, consumedAttributes),
      location: read(comparable, `${COMPARISON_LOCATION_DETAIL_PATH}@GSELocationType`, consumed, consumedAttributes),
      proximityMiles: null,
      weight: ''
    }));
    consumed.add(comparable);
  }

  // ---- approaches and reconciliation --------------------------------------
  data.reconciliation.salesComparisonValue = toNumber(
    readRoot(`${PATHS.salesComparison}@ValueIndicatedBySalesComparisonApproachAmount`)
  );
  data.reconciliation.costApproachValue = toNumber(
    readRoot(`${PATHS.costAnalysis}@ValueIndicatedByCostApproachAmount`)
  );
  data.reconciliation.incomeApproachValue = toNumber(
    readRoot(`${PATHS.incomeAnalysis}@ValueIndicatedByIncomeApproachAmount`)
  );
  data.reconciliation.indicatedValue = toNumber(readRoot(`${PATHS.valuation}@PropertyAppraisedValueAmount`));
  data.reconciliation.finalComments = readFirst(
    root,
    [`${PATHS.reconciliation}@_SummaryComment`],
    consumed,
    consumedAttributes
  );

  // ---- addendum text ------------------------------------------------------
  readRoot('PROPERTY/PROPERTY_ANALYSIS@_Type');
  const addendumComment = readRoot(form.addendumCommentPath);
  if (addendumComment) data.addenda.push({ title: form.addendumType, text: addendumComment });

  // ---- form-specific fields ----------------------------------------------
  if (form.formType === '1025') {
    data.subject.unitCount = toNumber(readRoot('PROPERTY@_UnitCount'));
    for (const unit of findElements(root, 'RENT_SCHEDULE_UNIT')) {
      const label = attrOf(unit, '_UnitIdentifier');
      const monthlyRent = toNumber(attrOf(unit, '_MonthlyRentAmount'));
      const leaseTerm = attrOf(unit, '_LeaseTerm');
      if (label || monthlyRent !== null || leaseTerm) {
        data.subject.rentSchedule.push({ unit: label, monthlyRent, leaseTerm });
      }
      consumed.add(unit);
    }
  }

  if (form.formType === '1004C') {
    const manufactured = getChild(getChild(root, 'PROPERTY'), 'MANUFACTURED_HOME');
    if (manufactured) {
      data.subject.manufactured.hudTag = attrOf(manufactured, '_HUDTagIdentifier');
      data.subject.manufactured.serialNumber = attrOf(manufactured, '_SerialNumber');
      data.subject.manufactured.titleNumber = attrOf(manufactured, '_TitleNumber');
      data.subject.manufactured.foundationType = attrOf(manufactured, '_FoundationType');
      consumed.add(manufactured);
    }
  }

  if (form.formType === '1004MC') {
    const market = getChild(getChild(getChild(root, 'PROPERTY'), 'NEIGHBORHOOD'), 'MARKET_CONDITIONS');
    if (market) {
      data.neighborhood.marketTrend.months = toNumber(attrOf(market, '_Months'));
      data.neighborhood.marketTrend.medianSalePrice = toNumber(attrOf(market, '_MedianSalePriceAmount'));
      data.neighborhood.marketTrend.daysOnMarket = toNumber(attrOf(market, '_DaysOnMarketCount'));
      data.neighborhood.marketTrend.supplyMonths = toNumber(attrOf(market, '_SupplyMonthsCount'));
      consumed.add(market);
    }
  }

  if (form.formType === '1004D') {
    const updateNode = getChild(root, 'APPRAISAL_UPDATE');
    const completionIndicator = updateNode
      ? attrOf(updateNode, 'AppraisalCompletionCertificateIndicator')
      : '';
    data.metadata.formType = completionIndicator === 'Y' ? 'CompletionReport' : 'AppraisalUpdate';

    // The 1004D completion report lists its repair and completion items in
    // VALUATION/_RECONCILIATION/REPAIRS. They are the same defects the 3.6
    // completion report carries in PROPERTY_DEFECT blocks.
    const reconciliation = getChild(getChild(root, 'VALUATION'), '_RECONCILIATION');
    const conditions = reconciliation ? getChildren(reconciliation, '_CONDITION_OF_APPRAISAL') : [];
    const conditionType = conditions.map((node) => attrOf(node, '_Type')).find(Boolean) || '';
    const repairs = reconciliation ? getChild(reconciliation, 'REPAIRS') : null;
    if (repairs) {
      for (const item of getChildren(repairs, 'REPAIR_ITEM')) {
        const description = read(item, '@_Description', consumed, consumedAttributes);
        const costToRepair = toNumber(read(item, '@_CostAmount', consumed, consumedAttributes));
        if (!description && costToRepair === null) continue;
        data.improvements.structures[0].defects.push({
          component: conditionType || 'RepairItem',
          severity: conditionType === 'SubjectToRepairs' ? 'Structural' : 'Cosmetic',
          description,
          costToRepair
        });
      }
    }

    report.notes.push(
      'UAD 2.6 Form 1004D update/completion report: the APPRAISAL_UPDATE block is preserved and REPAIR_ITEM entries are mapped to defects.'
    );
  }

  // ---- unmapped capture ---------------------------------------------------
  data.unmappedFields = collectUnmappedFields(root, consumed, {
    format: '2.6',
    consumedAttributes,
    excludeAttribute: (name) => name === 'xmlns' || name.startsWith('xmlns:') || name.startsWith('xlink:')
  });

  report.notes.push(
    'UAD 2.6 Form 1004 v1.0 maps the primary grid columns. Comparable rows are taken as fully mapped, so other grid columns are not carried into the model.'
  );

  report.formType = data.metadata.formType;
  report.message =
    `Parsed UAD 2.6 (${data.metadata.formType}): ` +
    `${data.improvements.structures.length} structure(s), ` +
    `${data.salesComparison.comparables.length} comparable(s), ` +
    `${data.unmappedFields.length} unmapped field(s), ${attachments.length} attachment(s).`;

  logger.info(report.message);
  if (data.unmappedFields.length) {
    logger.debug(`unmapped paths: ${data.unmappedFields.map((field) => field.path).join(', ')}`);
  }

  return {
    sourceFormat: '2.6',
    formType: data.metadata.formType,
    data,
    attachments,
    report
  };
}
