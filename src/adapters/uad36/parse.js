/**
 * UAD 3.6 URAR parser: MISMO node tree -> canonical Uad36Record.
 *
 * Every element read here is marked as consumed. Anything left in the
 * VALUATION_ANALYSIS subtree becomes an `unmappedFields` entry with a
 * rebuildable path, so composing 3.6 again never loses a domain value.
 */
import {
  attrOf,
  childText,
  collectUnmappedFields,
  findAllWhere,
  findElement,
  getChild,
  getChildren,
  parseXml,
  splitPath,
  stripBase64,
  textOf
} from '../../xml/codec.js';
import { createComparable, createUad36Record } from '../../model/uad36.js';
import { createReport } from '../../model/report.js';
import { createLogger } from '../../utils/logger.js';

const SEGMENT_RE = /^([^[\]]+)(?:\[(\d+)\])?$/;

export const UAD36_ANALYSIS_PATH =
  'DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/DEAL_SETS/DEAL_SET/DEALS/DEAL/SERVICES/SERVICE/VALUATION/VALUATION_RESPONSE/VALUATION_ANALYSES/VALUATION_ANALYSIS';

function childAt(node, segment) {
  if (!node || !node.children) return null;
  const m = SEGMENT_RE.exec(segment);
  if (!m) return null;
  const index = m[2] === undefined ? 0 : Number(m[2]);
  return node.children.filter((child) => child.name === m[1])[index] || null;
}

/** Read a value by path and mark every element on the path as consumed. */
function read(base, path, consumed) {
  const { segments, attribute } = splitPath(path);
  let current = base;
  const chain = [];
  for (const segment of segments) {
    current = childAt(current, segment);
    if (!current) return '';
    chain.push(current);
  }
  for (const node of chain) consumed.add(node);
  return attribute ? attrOf(current, attribute) : textOf(current);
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

/** Read the first non-empty value from a list of paths. */
function readAny(base, paths, consumed) {
  for (const path of paths) {
    const value = read(base, path, consumed);
    if (value !== '' && value !== null && value !== undefined) return value;
  }
  return '';
}

/** Read an area and convert it to square feet. */
function readAreaSqFt(base, path, consumed) {
  const { segments } = splitPath(path);
  let current = base;
  const chain = [];
  for (const segment of segments) {
    current = childAt(current, segment);
    if (!current) return null;
    chain.push(current);
  }
  for (const node of chain) consumed.add(node);
  const value = toNumber(textOf(current));
  if (value === null) return null;
  const unit = attrOf(current, 'AreaUnitOfMeasureType') || attrOf(current, 'UnitOfMeasureType') || '';
  if (unit === 'Acres') return value * 43560;
  if (unit === 'Hectares') return value * 107639.104;
  if (unit === 'SquareMeters') return value * 10.7639;
  return value;
}

/** Read the first area that exists from a list of paths. */
function readAreaSqFtAny(base, paths, consumed) {
  for (const path of paths) {
    const value = readAreaSqFt(base, path, consumed);
    if (value !== null) return value;
  }
  return null;
}

/** Mark a node and all of its descendants as read. */
function markSubtree(node, consumed) {
  if (!node) return;
  consumed.add(node);
  for (const child of node.children || []) markSubtree(child, consumed);
}

/** Convert a 3.x bath label ("2.1" = two full and one half) to the canonical total. */
function bathTotal(value) {
  const number = toNumber(value);
  if (number === null) return null;
  const full = Math.floor(number);
  return full + (number - full > 0 ? 0.5 : 0);
}

/** Read garage or carport spaces from CAR_STORAGES, then the unit detail. */
function readGarageSpaces(property, consumed) {
  const storages = findElement(property, 'CAR_STORAGES');
  let total = null;
  if (storages) {
    for (const storage of getChildren(storages, 'CAR_STORAGE')) {
      const detail = getChild(storage, 'CAR_STORAGE_DETAIL');
      const type = childText(detail, 'CarStorageType');
      if (type !== 'Garage' && type !== 'Carport') continue;
      const count = toNumber(read(storage, 'CAR_STORAGE_DETAIL/ParkingSpacesCount', consumed));
      read(storage, 'CAR_STORAGE_DETAIL/CarStorageType', consumed);
      if (count !== null) total = (total || 0) + count;
    }
  }
  if (total !== null) return total;
  const unit = findElement(property, 'PROPERTY_UNIT');
  return unit ? toNumber(read(unit, 'PROPERTY_UNIT_DETAIL/GarageCarportCount', consumed)) : null;
}

function isMetadataAttribute(name) {
  return (
    name === 'xmlns' ||
    name.startsWith('xmlns:') ||
    name.startsWith('xlink:') ||
    name.startsWith('gse:') ||
    name === 'MISMOReferenceModelIdentifier'
  );
}

/** Resolve a party by MISMO party role, e.g. 'Appraiser'. */
function partyByRole(deals, role) {
  const parties = findAllWhere(deals, (node) => node.name === 'PARTY');
  return (
    parties.find((party) =>
      findAllWhere(party, (node) => node.name === 'ROLE_DETAIL').some(
        (detail) => childText(detail, 'PartyRoleType') === role
      )
    ) || null
  );
}

function personName(party) {
  if (!party) return '';
  const name = findElement(party, 'NAME');
  if (!name) return '';
  const full = childText(name, 'FullName');
  if (full) return full;
  return [childText(name, 'FirstName'), childText(name, 'MiddleName'), childText(name, 'LastName')]
    .filter(Boolean)
    .join(' ')
    .trim();
}

/**
 * Parse UAD 3.6 XML.
 * @param {string} xml
 * @param {{ debug?: boolean, silent?: boolean, minBase64Length?: number }} [options]
 */
export function parseUad36(xml, options = {}) {
  const logger = createLogger('parse', options);
  const sourceFormat = options.sourceFormat || '3.6';
  const { xml: cleanXml, attachments } = stripBase64(xml, options);
  const { root } = parseXml(cleanXml);

  const report = createReport({ sourceFormat });
  const data = createUad36Record();
  const consumed = new Set();
  // MISMO 3.0-3.5 puts PROPERTIES and VALUATION_REPORT directly under
  // VALUATION_RESPONSE. 3.6 adds a VALUATION_ANALYSES wrapper. 3.4 and 3.5
  // also have a VALUATION_ANALYSES block under VALUATION_REPORT, so prefer
  // the response as the base for older files.
  const response = findElement(root, 'VALUATION_RESPONSE');
  const analysis =
    sourceFormat === '3.6'
      ? findElement(root, 'VALUATION_ANALYSIS') || response || root
      : response || findElement(root, 'VALUATION_ANALYSIS') || root;
  const deal = findElement(root, 'DEAL') || root;

  // ---- metadata -----------------------------------------------------------
  data.metadata.sourceFormat = sourceFormat;
  data.metadata.formType = 'URAR';
  const contentIdentifier = childText(
    getChild(getChild(analysis, 'VALUATION_REPORT'), 'VALUATION_REPORT_DETAIL'),
    'ValuationReportContentIdentifier'
  );
  // The document class names the report type. Only the URAR is supported, but
  // the record must not claim an update or completion report is a URAR.
  const documentClass = findElement(root, 'DOCUMENT_CLASS');
  const documentType = documentClass ? childText(documentClass, 'DocumentType') : '';
  const formTypeByDocumentType = {
    AppraisalReport: 'URAR',
    ValuationUpdate: 'AppraisalUpdate',
    ValuationCompletion: 'CompletionReport'
  };
  if (formTypeByDocumentType[documentType]) {
    data.metadata.formType = formTypeByDocumentType[documentType];
  }
  if (data.metadata.formType !== 'URAR') {
    report.notes.push(
      `Source document type is "${documentType}"; parsed with the URAR adapter (v1.0 covers the URAR only).`
    );
  } else if (contentIdentifier && !/URAR/i.test(contentIdentifier)) {
    report.notes.push(
      `Source report content is "${contentIdentifier}"; parsed with the URAR adapter (v1.0 covers the URAR only).`
    );
  }
  if (sourceFormat !== '3.6') {
    report.notes.push(
      `Source is MISMO ${sourceFormat}. Parsed with the 3.6 adapter; fields that moved between versions are kept in unmappedFields.`
    );
  }
  data.metadata.appraisalId = read(analysis, 'VALUATION_REPORT/VALUATION_REPORT_DETAIL/AppraiserFileIdentifier', consumed);
  data.metadata.effectiveDate = readAny(
    analysis,
    [
      'VALUATION_REPORT/VALUATION_RECONCILIATION/VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/AppraisalReportEffectiveDate',
      'VALUATION_REPORT/VALUATION_RECONCILIATION/VALUATION_RECONCILIATION_SUMMARIES/VALUATION_RECONCILIATION_SUMMARY/AppraisalReportEffectiveDate',
      'VALUATION_REPORT/VALUATION_REPORT_DETAIL/AppraisalReportEffectiveDate'
    ],
    consumed
  );
  data.metadata.reportDate = read(
    root,
    'DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/SIGNATORIES/SIGNATORY/EXECUTION/EXECUTION_DETAIL/ExecutionDate',
    consumed
  );

  // ---- assignment ---------------------------------------------------------
  const lender = partyByRole(deal, 'Lender');
  if (lender) {
    data.assignment.lenderName = childText(findElement(lender, 'LEGAL_ENTITY_DETAIL'), 'FullName');
    const address = findElement(lender, 'ADDRESS');
    data.assignment.lenderAddress = address
      ? [
          childText(address, 'AddressLineText'),
          childText(address, 'CityName'),
          childText(address, 'StateCode'),
          childText(address, 'PostalCode')
        ]
          .filter(Boolean)
          .join(', ')
      : '';
  }

  const amc = partyByRole(deal, 'ManagementCompany') || partyByRole(deal, 'AppraisalManagementCompany');
  if (amc) {
    data.assignment.amcName =
      childText(findElement(amc, 'LEGAL_ENTITY_DETAIL'), 'FullName') || personName(amc);
  }

  const appraiser = partyByRole(deal, 'Appraiser');
  if (appraiser) {
    data.assignment.appraiser.name = personName(appraiser);
    const license = findElement(appraiser, 'LICENSE_DETAIL');
    if (license) {
      data.assignment.appraiser.licenseId = childText(license, 'LicenseIdentifier');
      data.assignment.appraiser.state = childText(license, 'LicenseIssuingAuthorityStateCode');
    }
    data.assignment.appraiser.licenseType = childText(findElement(appraiser, 'APPRAISER_LICENSE'), 'AppraiserLicenseType');
    data.assignment.appraiser.companyName = childText(findElement(appraiser, 'APPRAISER_DETAIL'), 'AppraiserCompanyName');
  }

  for (const role of ['Borrower', 'CoBorrower']) {
    const name = personName(partyByRole(deal, role));
    if (name) data.assignment.borrowerNames.push(name);
  }

  // ---- subject property ---------------------------------------------------
  const properties = getChildren(getChild(analysis, 'PROPERTIES'), 'PROPERTY');
  const subject =
    properties.find((property) => attrOf(property, 'ValuationUseType') === 'SubjectProperty') || properties[0] || null;
  const comps = properties.filter((property) => attrOf(property, 'ValuationUseType') === 'SalesComparable');

  if (!subject) {
    report.missing.push({ targetPath: 'PROPERTIES/PROPERTY[SubjectProperty]', severity: 'error' });
  } else {
    consumed.add(subject);
    data.subject.address.street = read(subject, 'ADDRESS/AddressLineText', consumed);
    data.subject.address.unit = read(subject, 'ADDRESS/AddressAdditionalLineText', consumed);
    data.subject.address.city = read(subject, 'ADDRESS/CityName', consumed);
    data.subject.address.state = read(subject, 'ADDRESS/StateCode', consumed);
    data.subject.address.zip = read(subject, 'ADDRESS/PostalCode', consumed);
    data.subject.address.county = read(subject, 'ADDRESS/CountyName', consumed);
    data.subject.legalDescription = read(subject, 'PARCEL_SUMMARY/PARCEL_SUMMARY_DETAIL/ParcelsLegalDescription', consumed);
    data.subject.parcelId =
      read(subject, 'PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION/ParcelIdentifier', consumed) ||
      read(subject, 'PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION[1]/ParcelIdentifier', consumed);
    data.subject.propertyType = read(subject, 'PROPERTY_DETAIL/PropertyType', consumed);
    data.subject.unitCount =
      toNumber(read(subject, 'PROPERTY_DETAIL/PropertyUnitCount', consumed)) ??
      toNumber(read(subject, 'PROPERTY_DETAIL/DwellingCount', consumed)) ??
      toNumber(read(subject, 'PROPERTY_DETAIL/LivingUnitExcludingADUCount', consumed));
    // Some 3.6 files carry one PROPERTY_UNIT per dwelling instead of a total.
    if (data.subject.unitCount === null) {
      const unitsNode = findElement(subject, 'PROPERTY_UNITS');
      const units = unitsNode ? getChildren(unitsNode, 'PROPERTY_UNIT') : [];
      if (units.length > 1) data.subject.unitCount = units.length;
    }

    const project = getChild(subject, 'PROJECT');
    if (project) {
      // A project block is a condo marker when PropertyType is absent.
      if (!data.subject.propertyType) data.subject.propertyType = 'Condo';
      data.subject.condo.projectName = read(project, 'PROJECT_DETAIL/ProjectName', consumed);
      data.subject.condo.unitsInProject = toNumber(read(project, 'PROJECT_DETAIL/ProjectDwellingUnitCount', consumed));
      data.subject.condo.hoaDues = toNumber(read(project, 'PROJECT_DETAIL/HomeownersAssociationDuesAmount', consumed));
      data.subject.condo.hoaPeriod = read(project, 'PROJECT_DETAIL/HomeownersAssociationDuesPeriodType', consumed);
      data.subject.condo.projectPhase = read(project, 'PROJECT_DETAIL/ProjectPhaseIdentifier', consumed);
    }

    const site = getChild(subject, 'SITE');
    data.site.areaSqFt = readAreaSqFtAny(
      site,
      ['SITE_SIZE_LAYOUT/LotSizeAreaMeasure', 'SITE_SIZE_LAYOUT/LotSizeAreaNumber'],
      consumed
    );
    data.site.areaDescription = readAny(
      site,
      ['SITE_SIZE_LAYOUT/SiteAreaDescription', 'SITE_SIZE_LAYOUT/SiteAreaDescriptionType'],
      consumed
    );
    data.site.zoningCode = read(site, 'SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningClassificationIdentifier', consumed);
    data.site.zoningCompliance = read(site, 'SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningComplianceType', consumed);

    const neighborhood = getChild(subject, 'NEIGHBORHOOD');
    data.neighborhood.name = read(neighborhood, 'NEIGHBORHOOD_DETAIL/NeighborhoodName', consumed);
    data.neighborhood.locationType =
      read(neighborhood, 'NEIGHBORHOOD_DETAIL/PropertyNeighborhoodLocationType', consumed) ||
      read(neighborhood, 'NEIGHBORHOOD_DETAIL/NeighborhoodLocationType', consumed);
    data.neighborhood.builtUp = read(neighborhood, 'NEIGHBORHOOD_DETAIL/BuiltUpRangeType', consumed);
    data.neighborhood.propertyValuesTrend = read(neighborhood, 'NEIGHBORHOOD_DETAIL/PropertyValueTrendType', consumed);

    const market = getChild(subject, 'MARKET');
    if (market) {
      const marketDetail = getChild(market, 'MARKET_DETAIL');
      data.neighborhood.marketTrend.months = toNumber(
        read(marketDetail, 'MarketInventoryLookbackMonthsCount', consumed)
      );
      const inventories = getChildren(getChild(market, 'MARKET_INVENTORIES'), 'MARKET_INVENTORY');
      let activeListings = null;
      let totalSales = null;
      for (const inventory of inventories) {
        const type = childText(inventory, 'MarketInventoryType');
        if (type === 'ActiveListings') {
          activeListings = toNumber(read(inventory, 'MarketInventoryCount', consumed));
          data.neighborhood.marketTrend.daysOnMarket = toNumber(
            read(inventory, 'MarketInventoryMedianDaysOnMarketCount', consumed)
          );
          read(inventory, 'MarketInventoryType', consumed);
        } else if (type === 'TotalSales') {
          totalSales = toNumber(read(inventory, 'MarketInventoryCount', consumed));
          data.neighborhood.marketTrend.medianSalePrice = toNumber(
            read(inventory, 'MarketInventoryMedianPriceAmount', consumed)
          );
          read(inventory, 'MarketInventoryType', consumed);
        }
      }
      data.neighborhood.marketTrend.activeListings = activeListings;
      data.neighborhood.marketTrend.totalSales = totalSales;
      if (
        activeListings !== null &&
        totalSales !== null &&
        totalSales > 0 &&
        data.neighborhood.marketTrend.months > 0
      ) {
        data.neighborhood.marketTrend.supplyMonths =
          Math.round((activeListings / (totalSales / data.neighborhood.marketTrend.months)) * 10) / 10;
      }
    }

    data.improvements.overallQuality = read(subject, 'PROPERTY_DETAIL/OverallQualityRatingCode', consumed);
    data.improvements.overallCondition = read(subject, 'PROPERTY_DETAIL/OverallConditionRatingCode', consumed);

    const improvementsNode = getChild(subject, 'IMPROVEMENTS');
    let improvements = improvementsNode ? getChildren(improvementsNode, 'IMPROVEMENT') : [];
    // MISMO 3.0-3.5 uses IMPROVEMENT directly under PROPERTY.
    if (!improvements.length) improvements = getChildren(subject, 'IMPROVEMENT');
    // 3.0-3.5 keeps the primary year and GLA on PROPERTY_DETAIL.
    const propertyGla = toNumber(read(subject, 'PROPERTY_DETAIL/GrossLivingAreaSquareFeetNumber', consumed));
    const propertyYear = toNumber(read(subject, 'PROPERTY_DETAIL/PropertyStructureBuiltYear', consumed));

    for (const improvement of improvements) {
      // 3.0-3.5 puts PROPERTY_UNITS on PROPERTY, not on IMPROVEMENT.
      const unitsBase = getChild(improvement, 'PROPERTY_UNITS') ? improvement : subject;
      const isAdu =
        toBoolean(
          read(unitsBase, 'PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/AccessoryDwellingUnitIndicator', consumed)
        ) === true;
      const rawType = read(improvement, 'IMPROVEMENT_DETAIL/ImprovementType', consumed);
      const fullBaths = toNumber(
        read(unitsBase, 'PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/FullBathroomCount', consumed)
      );
      const halfBaths = toNumber(
        read(unitsBase, 'PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/HalfBathroomCount', consumed)
      );
      const bathroomNumber = bathTotal(
        read(unitsBase, 'PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/BathroomNumber', consumed)
      );
      const roomCount = toNumber(
        readAny(
          unitsBase,
          [
            'PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/RoomCount',
            'PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/TotalRoomCount',
            'PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/PropertyTotalRoomCount'
          ],
          consumed
        )
      );
      let totalRooms = roomCount;
      if (totalRooms === null) {
        const firstUnit = getChild(getChild(unitsBase, 'PROPERTY_UNITS'), 'PROPERTY_UNIT');
        const rooms = firstUnit ? findAllWhere(firstUnit, (node) => node.name === 'ROOM') : [];
        if (rooms.length) totalRooms = rooms.length;
      }

      const isPrimary = data.improvements.structures.length === 0;
      data.improvements.structures.push({
        structureType: isAdu ? 'ADU' : rawType === 'Dwelling' ? 'PrimaryDwelling' : rawType || 'PrimaryDwelling',
        yearBuilt:
          toNumber(read(improvement, 'IMPROVEMENT_DETAIL/PropertyStructureBuiltYear', consumed)) ??
          (isPrimary ? propertyYear : null),
        glaSqFt:
          toNumber(
            read(unitsBase, 'PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure', consumed)
          ) ?? (isPrimary ? propertyGla : null),
        totalRooms,
        bedrooms: toNumber(
          read(unitsBase, 'PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/BedroomCount', consumed)
        ),
        bathrooms:
          fullBaths === null && halfBaths === null
            ? bathroomNumber
            : (fullBaths || 0) + (halfBaths || 0) * 0.5,
        conditionRating:
          read(unitsBase, 'PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorConditionRatingCode', consumed) ||
          read(
            improvement,
            'STRUCTURE/STRUCTURE_ANALYSES/STRUCTURE_ANALYSIS/STRUCTURE_ANALYSIS_DETAIL/OverallConditionRatingIdentifier',
            consumed
          ),
        qualityRating:
          read(unitsBase, 'PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorQualityRatingCode', consumed) ||
          read(
            improvement,
            'STRUCTURE/STRUCTURE_ANALYSES/STRUCTURE_ANALYSIS/STRUCTURE_ANALYSIS_DETAIL/OverallQualityRatingIdentifier',
            consumed
          ),
        defects: []
      });

      // 3.0-3.5 keeps the overall ratings on the structure analysis block.
      if (isPrimary) {
        if (!data.improvements.overallCondition) {
          data.improvements.overallCondition = read(
            improvement,
            'STRUCTURE/STRUCTURE_ANALYSES/STRUCTURE_ANALYSIS/STRUCTURE_ANALYSIS_DETAIL/OverallConditionRatingIdentifier',
            consumed
          );
        }
        if (!data.improvements.overallQuality) {
          data.improvements.overallQuality = read(
            improvement,
            'STRUCTURE/STRUCTURE_ANALYSES/STRUCTURE_ANALYSIS/STRUCTURE_ANALYSIS_DETAIL/OverallQualityRatingIdentifier',
            consumed
          );
        }
      }

      // Manufactured-home and rent-schedule data live on the primary dwelling.
      if (data.improvements.structures.length === 1) {
        const manufactured = getChild(improvement, 'MANUFACTURED_HOME');
        if (manufactured) {
          // A manufactured-home block is the marker when PropertyType is absent.
          if (!data.subject.propertyType) data.subject.propertyType = 'ManufacturedHome';
          data.subject.manufactured.hudTag = read(
            manufactured,
            'MANUFACTURED_HOME_DETAIL/ManufacturedHomeHUDTagIdentifier',
            consumed
          );
          data.subject.manufactured.serialNumber = read(
            manufactured,
            'MANUFACTURED_HOME_DETAIL/ManufacturedHomeSerialNumberIdentifier',
            consumed
          );
          data.subject.manufactured.titleNumber = read(
            manufactured,
            'MANUFACTURED_HOME_DETAIL/ManufacturedHomeTitleIdentifier',
            consumed
          );
          data.subject.manufactured.foundationType = read(
            manufactured,
            'MANUFACTURED_HOME_DETAIL/ManufacturedHomeFoundationType',
            consumed
          );
        }
        for (const unit of getChildren(getChild(unitsBase, 'PROPERTY_UNITS'), 'PROPERTY_UNIT')) {
          const monthlyRent = toNumber(
            readAny(
              unit,
              ['PROPERTY_UNIT_DETAIL/MonthlyRentAmount', 'PROPERTY_UNIT_DETAIL/PropertyDwellingUnitEligibleRentAmount'],
              consumed
            )
          );
          const leaseTerm = read(unit, 'PROPERTY_UNIT_DETAIL/LeaseTerm', consumed);
          const label = read(unit, 'PROPERTY_UNIT_DETAIL/UnitIdentifier', consumed);
          // A unit label alone is not a rent row. Older files put a unit
          // identifier on the only dwelling, including a manufactured home.
          if (monthlyRent !== null || leaseTerm) {
            data.subject.rentSchedule.push({ unit: label, monthlyRent, leaseTerm });
          }
        }
      }
    }

    // MISMO 3.0-3.5 keeps the manufactured-home block under PROPERTY.
    const propertyManufactured = getChild(subject, 'MANUFACTURED_HOME');
    if (propertyManufactured && !data.subject.manufactured.hudTag) {
      if (!data.subject.propertyType) data.subject.propertyType = 'ManufacturedHome';
      data.subject.manufactured.hudTag = readAny(
        propertyManufactured,
        [
          'MANUFACTURED_HOME_DETAIL/ManufacturedHomeHUDTagIdentifier',
          'MANUFACTURED_HOME_DETAIL/ManufacturedHomeHUDDataPlateIdentifier'
        ],
        consumed
      );
      data.subject.manufactured.serialNumber = read(
        propertyManufactured,
        'MANUFACTURED_HOME_DETAIL/ManufacturedHomeSerialNumberIdentifier',
        consumed
      );
      data.subject.manufactured.titleNumber = read(
        propertyManufactured,
        'MANUFACTURED_HOME_DETAIL/ManufacturedHomeTitleIdentifier',
        consumed
      );
      data.subject.manufactured.foundationType = readAny(
        propertyManufactured,
        [
          'MANUFACTURED_HOME_DETAIL/ManufacturedHomeFoundationType',
          'MANUFACTURED_HOME_DETAIL/ManufacturedHomeAttachedToFoundationDescription'
        ],
        consumed
      );
    }

    const defectNodes = findAllWhere(subject, (node) => node.name === 'DEFECT');
    if (defectNodes.length) {
      let primary = data.improvements.structures[0];
      if (!primary) {
        primary = {
          structureType: 'PrimaryDwelling',
          yearBuilt: null,
          glaSqFt: null,
          totalRooms: null,
          bedrooms: null,
          bathrooms: null,
          conditionRating: '',
          qualityRating: '',
          defects: []
        };
        data.improvements.structures.push(primary);
      }
      if (!Array.isArray(primary.defects)) primary.defects = [];
      for (const defect of defectNodes) {
        const structural = toBoolean(read(defect, 'DEFECT_DETAIL/DefectItemAffectsSoundnessStructuralIntegrityIndicator', consumed));
        const component = read(defect, 'DEFECT_DETAIL/DefectComponentLabelType', consumed);
        const description = read(defect, 'DEFECT_DETAIL/DefectItemDescription', consumed);
        const costToRepair = toNumber(read(defect, 'DEFECT_DETAIL/DefectItemEstimatedCostToRepairAmount', consumed));
        // A restored completion block can leave a DEFECT node with only its
        // completion-specific fields. Do not turn that into an empty defect.
        if (!component && !description && structural === null && costToRepair === null) continue;
        primary.defects.push({
          component,
          severity: structural === true ? 'Structural' : 'Cosmetic',
          description,
          costToRepair
        });
      }
    }

    // MISMO 3.0-3.5 keeps repair items under PROPERTY/REPAIR.
    const repairItems = findAllWhere(subject, (node) => node.name === 'REPAIR_ITEM');
    if (repairItems.length) {
      let primary = data.improvements.structures[0];
      if (!primary) {
        primary = {
          structureType: 'PrimaryDwelling',
          yearBuilt: propertyYear,
          glaSqFt: propertyGla,
          totalRooms: null,
          bedrooms: null,
          bathrooms: null,
          conditionRating: '',
          qualityRating: '',
          defects: []
        };
        data.improvements.structures.push(primary);
      }
      if (!Array.isArray(primary.defects)) primary.defects = [];
      for (const item of repairItems) {
        const description = read(item, 'RepairItemDescription', consumed);
        const costToRepair = toNumber(read(item, 'RepairItemCostAmount', consumed));
        if (!description && costToRepair === null) continue;
        primary.defects.push({ component: '', severity: 'Cosmetic', description, costToRepair });
      }
    }

    data.assignment.contract.salePrice = toNumber(
      read(subject, 'SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/SalesContractAmount', consumed)
    );
    data.assignment.contract.contractDate = read(
      subject,
      'SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/SalesContractDate',
      consumed
    );
    data.assignment.contract.isArmLength = toBoolean(
      read(subject, 'SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/ArmsLengthIndicator', consumed)
    );
    data.assignment.contract.concessionAmount = toNumber(
      read(subject, 'SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/TotalSalesConcessionAmount', consumed)
    );
  }

  // ---- comparables --------------------------------------------------------
  const comparableByLabel = new Map();
  comps.forEach((property, index) => {
    consumed.add(property);
    const compUnit = findElement(property, 'PROPERTY_UNIT');
    const fullBaths = compUnit
      ? toNumber(read(compUnit, 'PROPERTY_UNIT_DETAIL/FullBathroomCount', consumed))
      : null;
    const halfBaths = compUnit
      ? toNumber(read(compUnit, 'PROPERTY_UNIT_DETAIL/HalfBathroomCount', consumed))
      : null;
    const comparableBathroomNumber = compUnit
      ? bathTotal(read(compUnit, 'PROPERTY_UNIT_DETAIL/BathroomNumber', consumed))
      : null;
    const comparable = createComparable({
      index:
        toNumber(read(property, 'COMPARABLE/COMPARABLE_DETAIL/PropertyOrdinalNumber', consumed)) ??
        toNumber(read(property, 'COMPARABLE/COMPARABLE_DETAIL/ComparableIdentifier', consumed)) ??
        index + 1,
      address: {
        street: read(property, 'ADDRESS/AddressLineText', consumed),
        city: read(property, 'ADDRESS/CityName', consumed),
        state: read(property, 'ADDRESS/StateCode', consumed),
        zip: read(property, 'ADDRESS/PostalCode', consumed)
      },
      salePrice: toNumber(
        read(property, 'SALES_HISTORIES/SALES_HISTORY/OwnershipTransferTransactionAmount', consumed)
      ),
      saleDate: read(property, 'SALES_HISTORIES/SALES_HISTORY/OwnershipTransferDate', consumed),
      saleType: read(property, 'SALES_HISTORIES/SALES_HISTORY/OwnershipTransferTransactionType', consumed),
      glaSqFt:
        (compUnit
          ? toNumber(read(compUnit, 'PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure', consumed))
          : null) ?? toNumber(read(property, 'PROPERTY_DETAIL/GrossLivingAreaSquareFeetNumber', consumed)),
      bedrooms: compUnit ? toNumber(read(compUnit, 'PROPERTY_UNIT_DETAIL/BedroomCount', consumed)) : null,
      bathrooms:
        fullBaths === null && halfBaths === null
          ? comparableBathroomNumber
          : (fullBaths || 0) + (halfBaths || 0) * 0.5,
      yearBuilt:
        toNumber(
          read(property, 'IMPROVEMENTS/IMPROVEMENT/IMPROVEMENT_DETAIL/PropertyStructureBuiltYear', consumed)
        ) ?? toNumber(read(property, 'PROPERTY_DETAIL/PropertyStructureBuiltYear', consumed)),
      lotSizeSqFt: readAreaSqFtAny(
        property,
        ['SITE/SITE_SIZE_LAYOUT/LotSizeAreaMeasure', 'SITE/SITE_SIZE_LAYOUT/LotSizeAreaNumber'],
        consumed
      ),
      garageSpaces: readGarageSpaces(property, consumed),
      basementFinishedSqFt: compUnit
        ? toNumber(
            readAny(
              compUnit,
              [
                'PROPERTY_UNIT_AREA/UnitStandardBelowGradeFinishedAreaMeasure',
                'PROPERTY_UNIT_AREA/UnitFinishedBelowGradeAreaMeasure'
              ],
              consumed
            )
          )
        : null,
      view: read(property, 'SITE/SITE_VIEWS/SITE_VIEW/ViewType', consumed),
      location: read(property, 'COMPARABLE/COMPARABLE_DETAIL/PropertyLocationType', consumed),
      condition: compUnit ? read(compUnit, 'PROPERTY_UNIT_DETAIL/InteriorConditionRatingCode', consumed) : '',
      quality: compUnit ? read(compUnit, 'PROPERTY_UNIT_DETAIL/InteriorQualityRatingCode', consumed) : '',
      netAdjustment: toNumber(
        readAny(
          property,
          [
            'COMPARABLE/COMPARABLE_DETAIL/SalePriceNetTotalAdjustmentAmount',
            'COMPARABLE/COMPARABLE_DETAIL/SalePriceTotalAdjustmentAmount'
          ],
          consumed
        )
      ),
      adjustedSalePrice: toNumber(read(property, 'COMPARABLE/COMPARABLE_DETAIL/AdjustedSalesPriceAmount', consumed)),
      proximityMiles: toNumber(
        read(property, 'COMPARABLE/COMPARABLE_DETAIL/ProximityToSubjectDistanceLinearMeasure', consumed)
      ),
      weight: read(property, 'COMPARABLE/COMPARABLE_DETAIL/ComparableWeightType', consumed)
    });
    data.salesComparison.comparables.push(comparable);
    const label = attrOf(property, 'xlink:label');
    if (label) comparableByLabel.set(label, comparable);
  });

  // ---- comparable data sources -------------------------------------------
  // 3.6 links a comparable to its DATA_SOURCE through a RELATIONSHIP arc.
  const dataSourceByLabel = new Map();
  const dataSourcesNode = findElement(root, 'DATA_SOURCES');
  if (dataSourcesNode) {
    for (const source of getChildren(dataSourcesNode, 'DATA_SOURCE')) {
      const label = attrOf(source, 'xlink:label');
      if (!label) continue;
      dataSourceByLabel.set(label, {
        node: source,
        type: childText(source, 'DataSourceType')
      });
    }
  }
  const relationshipsNode = findElement(root, 'RELATIONSHIPS');
  if (relationshipsNode) {
    for (const relationship of getChildren(relationshipsNode, 'RELATIONSHIP')) {
      const arcrole = attrOf(relationship, 'xlink:arcrole') || '';
      if (!arcrole.endsWith('DATA_SOURCE_IsDataSourceFor_PROPERTY')) continue;
      const source = dataSourceByLabel.get(attrOf(relationship, 'xlink:from'));
      const comparable = comparableByLabel.get(attrOf(relationship, 'xlink:to'));
      if (!source || !comparable || !source.type) continue;
      const isVerification = source.type === 'ExteriorInspection' || source.type === 'PhysicalMeasurement';
      if (isVerification) {
        if (!comparable.verificationSource) comparable.verificationSource = source.type;
      } else if (!comparable.dataSource) {
        comparable.dataSource = source.type;
      }
      consumed.add(source.node);
      consumed.add(relationship);
    }
  }

  // ---- other relationship arcs -------------------------------------------
  // Keep signatory, defect and similar arcs that the model does not name.
  if (relationshipsNode) {
    for (const relationship of getChildren(relationshipsNode, 'RELATIONSHIP')) {
      const arcrole = attrOf(relationship, 'xlink:arcrole') || '';
      if (arcrole.endsWith('DATA_SOURCE_IsDataSourceFor_PROPERTY')) continue;
      data.relationships.push({
        arcrole,
        from: attrOf(relationship, 'xlink:from') || '',
        to: attrOf(relationship, 'xlink:to') || ''
      });
      consumed.add(relationship);
    }
  }

  // ---- approaches and reconciliation --------------------------------------
  const reportNode = getChild(analysis, 'VALUATION_REPORT');
  const approaches = getChild(reportNode, 'APPROACH_TO_VALUE');
  data.salesComparison.comments = readAny(
    approaches,
    [
      'SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL/SalesComparisonCommentDescription',
      'SALES_COMPARISON_APPROACH/SalesComparisonCommentDescription'
    ],
    consumed
  );
  data.reconciliation.salesComparisonValue = toNumber(
    readAny(
      approaches,
      [
        'SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL/ValueIndicatedBySalesComparisonAmount',
        'SALES_COMPARISON_APPROACH/ValueIndicatedBySalesComparisonAmount'
      ],
      consumed
    )
  );
  data.reconciliation.costApproachValue = toNumber(
    read(approaches, 'COST_APPROACH/COST_APPROACH_DETAIL/ValueIndicatedByCostApproachAmount', consumed)
  );
  data.reconciliation.incomeApproachValue = toNumber(
    read(approaches, 'INCOME_APPROACH/INCOME_APPROACH_DETAIL/ValueIndicatedByIncomeApproachAmount', consumed)
  );

  const reconciliation = getChild(reportNode, 'VALUATION_RECONCILIATION');
  data.reconciliation.indicatedValue = toNumber(
    readAny(
      reconciliation,
      [
        'VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/OpinionOfValueAmount',
        'VALUATION_RECONCILIATION_SUMMARIES/VALUATION_RECONCILIATION_SUMMARY/OpinionOfValueAmount',
        'VALUATION_RECONCILIATION_DETAIL/OpinionOfValueAmount'
      ],
      consumed
    )
  );
  data.reconciliation.asIsCondition = read(
    reconciliation,
    'VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/PropertyAsIsConditionRatingCode',
    consumed
  );
  data.reconciliation.finalComments = read(
    reconciliation,
    'VALUATION_RECONCILIATION_DETAIL/ValuationReconciliationSummaryCommentDescription',
    consumed
  );

  // ---- commentaries become addenda ---------------------------------------
  for (const commentary of findAllWhere(reportNode, (node) => node.name === 'VALUATION_COMMENTARY')) {
    consumed.add(commentary);
    const title = childText(commentary, 'ValuationAnalysisCategoryType') || 'General Addendum';
    const text = childText(commentary, 'ValuationCommentText');
    // Keep a commentary with no text so its position and any unmapped
    // children (for example ValueMarketabilityImpactType) survive a round trip.
    data.addenda.push({ title, text: text || '' });
  }

  // ---- unmapped capture ---------------------------------------------------
  // PARTIES and DATA_SOURCES are read from their own containers. Exclude them
  // so a composer does not copy them into VALUATION_ANALYSIS.
  if (sourceFormat !== '3.6') {
    markSubtree(getChild(analysis, 'PARTIES'), consumed);
    markSubtree(getChild(analysis, 'DATA_SOURCES'), consumed);
  }
  data.unmappedFields = collectUnmappedFields(analysis, consumed, {
    format: sourceFormat,
    excludeAttribute: isMetadataAttribute
  });

  report.formType = data.metadata.formType;
  report.message =
    `Parsed UAD ${sourceFormat} (${data.metadata.formType}): ` +
    `${data.improvements.structures.length} structure(s), ` +
    `${data.salesComparison.comparables.length} comparable(s), ` +
    `${data.unmappedFields.length} unmapped field(s), ${attachments.length} attachment(s).`;

  logger.info(report.message);
  if (data.unmappedFields.length) {
    logger.debug(`unmapped paths: ${data.unmappedFields.map((field) => field.path).join(', ')}`);
  }

  return {
    sourceFormat,
    formType: data.metadata.formType,
    data,
    attachments,
    report
  };
}
