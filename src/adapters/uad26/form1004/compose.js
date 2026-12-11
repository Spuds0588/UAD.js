/**
 * UAD 2.6 Form 1004 composer: canonical Uad36Record -> MISMO 2.6 XML.
 *
 * Anything 2.6 cannot hold (ADU structures, extra structures, defects, extra
 * commentary, unmapped 3.6 fields) is appended to the Additional Features
 * comment instead of being dropped. `spilloverToAddendum: false` turns that
 * off and records the losses in `report.dropped` instead.
 */
import { buildXml, makeElement, rehydrateBase64, writePath } from '../../../xml/codec.js';
import { addCombined, addDropped, addMissing, addNote, createReport, finalizeReport } from '../../../model/report.js';
import { createLogger } from '../../../utils/logger.js';
import { formatSpilloverText } from '../../../utils/spillover.js';
import {
  BUILT_UP_36_TO_26,
  COMPARISON_DETAIL_PATH,
  COMPARISON_LOCATION_DETAIL_PATH,
  COMPARISON_VIEW_DETAIL_PATH,
  PATHS,
  PROPERTY_TYPE_36_TO_26,
  PROPERTY_TYPE_PATH,
  formatBathroomCount,
  isSpillOnlyStructure,
  toShortDate
} from './mapping.js';
import { FORMS, formByType } from '../forms.js';

const SHORT_DATE_EXTENSION =
  'COMPARISON_DATE_EXTENSION/COMPARISON_DATE_EXTENSION_SECTION/COMPARISON_DATE_EXTENSION_SECTION_DATA/OFFERING_DISPOSITION';

function baseDocument() {
  return makeElement('VALUATION_RESPONSE');
}

function ensure(root, path) {
  const segments = path.split('/').filter(Boolean);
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

/** Collect everything 2.6 cannot represent, plus where it will go. */
function collectSpillover(data, form, skipPaths = new Set()) {
  const holdsUnitCount = form.formType === '1025';
  const holdsRentSchedule = form.formType === '1025';
  const holdsManufactured = form.formType === '1004C';
  const holdsMarketTrend = form.formType === '1004MC';
  const holdsMultiFamily = form.formType === '1025';
  const groups = [];

  const structures = Array.isArray(data?.improvements?.structures) ? data.improvements.structures : [];
  const unsupportedStructures = structures.filter((structure) =>
    isSpillOnlyStructure(structure?.structureType || 'PrimaryDwelling')
  );
  if (unsupportedStructures.length) {
    groups.push({
      sourcePaths: unsupportedStructures.map(
        (structure) => `improvements.structures[${structures.indexOf(structure)}]`
      ),
      note: `${unsupportedStructures.length} structure(s) have no UAD 2.6 data point (ADU, detached garage) and were appended to the addendum`,
      entries: unsupportedStructures.flatMap((structure) => [
        { path: `improvements.structures.structureType`, value: structure?.structureType },
        { path: 'improvements.structures.yearBuilt', value: structure?.yearBuilt },
        { path: 'improvements.structures.glaSqFt', value: structure?.glaSqFt },
        { path: 'improvements.structures.bedrooms', value: structure?.bedrooms },
        { path: 'improvements.structures.bathrooms', value: structure?.bathrooms },
        { path: 'improvements.structures.conditionRating', value: structure?.conditionRating },
        { path: 'improvements.structures.qualityRating', value: structure?.qualityRating }
      ])
    });
  }

  const defects = structures[0]?.defects || [];
  if (defects.length && form.formType !== '1004D') {
    groups.push({
      sourcePaths: defects.map((defect, index) => `improvements.structures[0].defects[${index}]`),
      note: `${defects.length} defect(s) have no UAD 2.6 data point and were appended to the addendum`,
      entries: defects.flatMap((defect) => [
        { path: 'improvements.defects.component', value: defect?.component },
        { path: 'improvements.defects.severity', value: defect?.severity },
        { path: 'improvements.defects.description', value: defect?.description },
        { path: 'improvements.defects.costToRepair', value: defect?.costToRepair }
      ])
    });
  }

  const addenda = (Array.isArray(data?.addenda) ? data.addenda : []).filter(
    (addendum) => addendum?.title !== form.addendumType
  );
  if (addenda.length) {
    groups.push({
      sourcePaths: addenda.map((addendum, index) => `addenda[${index}]`),
      note: `${addenda.length} addendum block(s) were appended to the 1004 Additional Features comment`,
      entries: addenda.map((addendum) => ({
        path: `addenda.${addendum?.title || 'General Addendum'}`,
        value: addendum?.text
      }))
    });
  }

  if (data?.salesComparison?.comments) {
    groups.push({
      sourcePaths: ['salesComparison.comments'],
      note: 'UAD 3.6 sales comparison commentary was appended to the addendum',
      entries: [{ path: 'salesComparison.comments', value: data.salesComparison.comments }]
    });
  }

  // 0.2.0 model fields that Form 1004 has no mapping for yet. They spill now
  // and 5.3 maps the ones the 1004 grid can hold.
  const phase5 = [];
  const addPhase5 = (path, value) => {
    if (value !== null && value !== undefined && value !== '') phase5.push({ path, value });
  };
  const subject = data?.subject || {};
  // A one-unit form has no multi-family property type field.
  if (subject.propertyType === 'MultiFamily' && !holdsMultiFamily) {
    addPhase5('subject.propertyType', subject.propertyType);
  }
  if (!holdsUnitCount) addPhase5('subject.unitCount', subject.unitCount);
  if (!holdsManufactured) {
    addPhase5('subject.manufactured.hudTag', subject.manufactured?.hudTag);
    addPhase5('subject.manufactured.serialNumber', subject.manufactured?.serialNumber);
    addPhase5('subject.manufactured.titleNumber', subject.manufactured?.titleNumber);
    addPhase5('subject.manufactured.foundationType', subject.manufactured?.foundationType);
  }
  if (!holdsRentSchedule) {
    for (const [index, entry] of (Array.isArray(subject.rentSchedule) ? subject.rentSchedule : []).entries()) {
      addPhase5(`subject.rentSchedule[${index}].unit`, entry?.unit);
      addPhase5(`subject.rentSchedule[${index}].monthlyRent`, entry?.monthlyRent);
      addPhase5(`subject.rentSchedule[${index}].leaseTerm`, entry?.leaseTerm);
    }
  }
  if (!holdsMarketTrend) {
    const marketTrend = data?.neighborhood?.marketTrend || {};
    addPhase5('neighborhood.marketTrend.months', marketTrend.months);
    addPhase5('neighborhood.marketTrend.medianSalePrice', marketTrend.medianSalePrice);
    addPhase5('neighborhood.marketTrend.daysOnMarket', marketTrend.daysOnMarket);
    addPhase5('neighborhood.marketTrend.supplyMonths', marketTrend.supplyMonths);
  }
  for (const [index, comparable] of (Array.isArray(data?.salesComparison?.comparables)
    ? data.salesComparison.comparables
    : []
  ).entries()) {
    for (const key of ['dataSource', 'verificationSource']) {
      addPhase5(`salesComparison.comparables[${index}].${key}`, comparable?.[key]);
    }
  }
  if (phase5.length) {
    groups.push({
      sourcePaths: phase5.map((entry) => entry.path),
      note: `${phase5.length} field(s) from the 0.2.0 model have no UAD 2.6 mapping yet and were appended to the addendum`,
      entries: phase5
    });
  }

  const fromOtherFormats = (Array.isArray(data?.unmappedFields) ? data.unmappedFields : []).filter(
    (field) => field?.format !== '2.6' && !skipPaths.has(field.path)
  );
  if (fromOtherFormats.length) {
    groups.push({
      sourcePaths: fromOtherFormats.map((field) => field.path),
      note: `${fromOtherFormats.length} source field(s) have no UAD 2.6 data point and were appended to the addendum`,
      entries: fromOtherFormats
    });
  }

  return groups;
}

/**
 * Compose UAD 2.6 Form 1004 XML.
 * @param {object} data Uad36Record
 * @param {{ attachments?: object[], formType?: string, spilloverToAddendum?: boolean,
 *   report?: object, debug?: boolean, silent?: boolean }} [options]
 * @returns {{ xml: string, report: object }}
 */
export function composeUad26(data, options = {}) {
  const logger = createLogger('compose', options);
  const report = options.report || createReport();
  const form = formByType(options.formType) || FORMS['1004'];
  const is1004D = form.formType === '1004D';
  const updateType = data?.metadata?.formType;
  report.sourceFormat = report.sourceFormat || data?.metadata?.sourceFormat || '3.6';
  report.targetFormat = '2.6';
  report.formType = form.formType;

  const root = baseDocument();
  const property = ensure(root, PATHS.property);

  // ---- report header ------------------------------------------------------
  writePath(ensure(root, PATHS.report), '@AppraisalFormType', form.formTypeCode);
  writePath(ensure(root, PATHS.report), '@AppraiserAdditionalFileIdentifier', data?.metadata?.appraisalId);
  writePath(ensure(root, PATHS.report), '@AppraiserReportSignedDate', data?.metadata?.reportDate);
  writePath(ensure(root, 'REPORT/FORM'), '@AppraisalReportContentName', form.reportContentName);

  // ---- parties ------------------------------------------------------------
  writePath(ensure(root, PATHS.lender), '@_UnparsedName', data?.assignment?.lenderName);
  writePath(ensure(root, PATHS.lender), '@AppraisalFormsUnparsedAddress', data?.assignment?.lenderAddress);
  writePath(ensure(root, PATHS.amc), '@GSEManagementCompanyName', data?.assignment?.amcName);
  const appraiser = ensure(root, PATHS.appraiser);
  writePath(appraiser, '@_Name', data?.assignment?.appraiser?.name);
  const license = ensure(root, PATHS.appraiserLicense);
  writePath(license, '@_Type', data?.assignment?.appraiser?.licenseType || 'License');
  writePath(license, '@_Identifier', data?.assignment?.appraiser?.licenseId);
  writePath(license, '@_State', data?.assignment?.appraiser?.state);

  const borrowers = Array.isArray(data?.assignment?.borrowerNames) ? data.assignment.borrowerNames : [];
  borrowers.forEach((name, index) => {
    writePath(ensure(root, index === 0 ? PATHS.borrowerName : `${PATHS.borrowerName}[${index}]`), '@GSEBorrowerName', name);
  });

  // ---- subject ------------------------------------------------------------
  writePath(property, '@_StreetAddress', data?.subject?.address?.street);
  writePath(property, '@_StreetAddress2', data?.subject?.address?.unit);
  writePath(property, '@_City', data?.subject?.address?.city);
  writePath(property, '@_State', data?.subject?.address?.state);
  writePath(property, '@_PostalCode', data?.subject?.address?.zip);
  writePath(property, '@_County', data?.subject?.address?.county);
  writePath(ensure(root, PATHS.legalDescription), '@_TextDescription', data?.subject?.legalDescription);
  writePath(ensure(root, PATHS.parcel), '@GSEAssessorsParcelIdentifier', data?.subject?.parcelId);

  const propertyTypeMap = form.propertyTypeMap36 || PROPERTY_TYPE_36_TO_26;
  const propertyType26 = propertyTypeMap[data?.subject?.propertyType];
  if (propertyType26) {
    const propertyType = ensure(root, PROPERTY_TYPE_PATH);
    propertyType.attrs.GSE_PropertyType = propertyType26;
    if (data.subject.propertyType === 'PUD') propertyType.attrs.GSE_PUDIndicator = 'Y';
  }

  const condo = data?.subject?.condo || {};
  const hasCondo = [condo.projectName, condo.hoaDues, condo.hoaPeriod, condo.unitsInProject, condo.projectPhase].some(
    (value) => value !== null && value !== undefined && value !== ''
  );
  if (hasCondo) {
    const project = ensure(property, 'PROJECT');
    writePath(project, '@_Name', condo.projectName);
    writeNumber(project, '@_HomeownersAssociationDuesAmount', condo.hoaDues);
    writePath(project, '@_HomeownersAssociationDuesPeriodType', condo.hoaPeriod);
    writeNumber(project, '@_ProjectDwellingUnitCount', condo.unitsInProject);
    writePath(project, '@_ProjectPhaseIdentifier', condo.projectPhase);
  }

  if (form.formType === '1025') {
    writeNumber(property, '@_UnitCount', data?.subject?.unitCount);
    const rentSchedule = Array.isArray(data?.subject?.rentSchedule) ? data.subject.rentSchedule : [];
    rentSchedule.forEach((entry, index) => {
      const unit = ensure(root, `PROPERTY/RENT_SCHEDULE/RENT_SCHEDULE_UNIT[${index}]`);
      writePath(unit, '@_UnitIdentifier', entry?.unit);
      writeNumber(unit, '@_MonthlyRentAmount', entry?.monthlyRent);
      writePath(unit, '@_LeaseTerm', entry?.leaseTerm);
    });
  }

  if (form.formType === '1004C') {
    const manufactured = ensure(property, 'MANUFACTURED_HOME');
    writePath(manufactured, '@_HUDTagIdentifier', data?.subject?.manufactured?.hudTag);
    writePath(manufactured, '@_SerialNumber', data?.subject?.manufactured?.serialNumber);
    writePath(manufactured, '@_TitleNumber', data?.subject?.manufactured?.titleNumber);
    writePath(manufactured, '@_FoundationType', data?.subject?.manufactured?.foundationType);
  }

  if (form.formType === '1004MC') {
    const market = ensure(property, 'NEIGHBORHOOD/MARKET_CONDITIONS');
    writeNumber(market, '@_Months', data?.neighborhood?.marketTrend?.months);
    writeNumber(market, '@_MedianSalePriceAmount', data?.neighborhood?.marketTrend?.medianSalePrice);
    writeNumber(market, '@_DaysOnMarketCount', data?.neighborhood?.marketTrend?.daysOnMarket);
    writeNumber(market, '@_SupplyMonthsCount', data?.neighborhood?.marketTrend?.supplyMonths);
  }

  const contract = ensure(root, PATHS.salesContract);
  writeNumber(contract, '@_Amount', data?.assignment?.contract?.salePrice);
  writePath(contract, '@_Date', data?.assignment?.contract?.contractDate);
  if (data?.assignment?.contract?.isArmLength !== null && data?.assignment?.contract?.isArmLength !== undefined) {
    writePath(contract, '@_ArmsLengthIndicator', data.assignment.contract.isArmLength ? 'Y' : 'N');
  }

  const site = ensure(root, PATHS.site);
  writePath(site, '@_AreaDescription', data?.site?.areaDescription || data?.site?.areaSqFt);
  writePath(site, '@_ZoningClassificationIdentifier', data?.site?.zoningCode);
  writePath(site, '@_ZoningComplianceType', data?.site?.zoningCompliance);

  const neighborhood = ensure(root, PATHS.neighborhood);
  writePath(neighborhood, '@_Name', data?.neighborhood?.name);
  writePath(neighborhood, '@PropertyNeighborhoodLocationType', data?.neighborhood?.locationType);
  writePath(
    neighborhood,
    '@_BuiltupRangeType',
    BUILT_UP_36_TO_26[data?.neighborhood?.builtUp] || data?.neighborhood?.builtUp
  );
  writePath(neighborhood, '@_PropertyValueTrendType', data?.neighborhood?.propertyValuesTrend);

  const primary = (Array.isArray(data?.improvements?.structures) ? data.improvements.structures : [])[0] || null;
  const structure = ensure(root, PATHS.structure);
  writeNumber(structure, '@PropertyStructureBuiltYear', primary?.yearBuilt);
  writeNumber(structure, '@GrossLivingAreaSquareFeetCount', primary?.glaSqFt);
  writeNumber(structure, '@TotalRoomCount', primary?.totalRooms);
  writeNumber(structure, '@TotalBedroomCount', primary?.bedrooms);
  writePath(structure, '@TotalBathroomCount', formatBathroomCount(primary?.bathrooms));

  // ---- comparison grid ----------------------------------------------------
  // A 1004D update or completion report has no sales comparison grid or
  // approach sections. The 3.6 update/completion composer skips them too.
  if (!is1004D) {
    const salesComparison = ensure(root, PATHS.salesComparison);
  writeNumber(
    salesComparison,
    '@ValueIndicatedBySalesComparisonApproachAmount',
    data?.reconciliation?.salesComparisonValue
  );

  const subjectGrid = ensure(root, `${PATHS.comparableSale}[0]`);
  subjectGrid.attrs.PropertySequenceIdentifier = '0';
  const subjectGridDetail = ensure(subjectGrid, COMPARISON_DETAIL_PATH);
  writePath(subjectGridDetail, '@GSEOverallConditionType', data?.improvements?.overallCondition);
  writePath(subjectGridDetail, '@GSEQualityOfConstructionRatingType', data?.improvements?.overallQuality);

  const comparables = Array.isArray(data?.salesComparison?.comparables) ? data.salesComparison.comparables : [];
  comparables.forEach((comparable, index) => {
    const node = ensure(root, `${PATHS.comparableSale}[${index + 1}]`);
    node.attrs.PropertySequenceIdentifier = String(comparable?.index || index + 1);
    writeNumber(node, '@PropertySalesAmount', comparable?.salePrice);
    writeNumber(node, '@SalePriceTotalAdjustmentAmount', comparable?.netAdjustment);
    writeNumber(node, '@AdjustedSalesPriceAmount', comparable?.adjustedSalePrice);

    const address = ensure(node, 'ADDRESS');
    address.attrs._StreetAddress = comparable?.address?.street || '';
    address.attrs._City = comparable?.address?.city || '';
    address.attrs._State = comparable?.address?.state || '';
    address.attrs._PostalCode = comparable?.address?.zip || '';

    writeNumber(ensure(node, 'STRUCTURE'), '@GrossLivingAreaSquareFeetCount', comparable?.glaSqFt);
    const detail = ensure(node, COMPARISON_DETAIL_PATH);
    writePath(detail, '@GSEOverallConditionType', comparable?.condition);
    writePath(detail, '@GSEQualityOfConstructionRatingType', comparable?.quality);
    writePath(detail, '@GSESaleType', comparable?.saleType);
    writeNumber(detail, '@GSEBedroomCount', comparable?.bedrooms);
    if (comparable?.bathrooms !== null && comparable?.bathrooms !== undefined && comparable.bathrooms !== '') {
      const full = Math.floor(Number(comparable.bathrooms));
      const half = Number(comparable.bathrooms) - full >= 0.5 ? 1 : 0;
      writePath(detail, '@GSEFullBathroomCount', String(full));
      if (half) writePath(detail, '@GSEHalfBathroomCount', String(half));
    }
    writeNumber(detail, '@GSEYearBuilt', comparable?.yearBuilt);
    writeNumber(detail, '@GSELotSizeArea', comparable?.lotSizeSqFt);
    writeNumber(detail, '@GSEGarageCarportCount', comparable?.garageSpaces);
    writeNumber(detail, '@GSEBasementFinishedArea', comparable?.basementFinishedSqFt);
    writePath(ensure(node, COMPARISON_VIEW_DETAIL_PATH), '@GSEViewType', comparable?.view);
    writePath(ensure(node, COMPARISON_LOCATION_DETAIL_PATH), '@GSELocationType', comparable?.location);
    writePath(ensure(node, SHORT_DATE_EXTENSION), '@GSEShortDateDescription', toShortDate(comparable?.saleDate));
  });

    writeNumber(ensure(root, PATHS.costAnalysis), '@ValueIndicatedByCostApproachAmount', data?.reconciliation?.costApproachValue);
    writeNumber(
      ensure(root, PATHS.incomeAnalysis),
      '@ValueIndicatedByIncomeApproachAmount',
      data?.reconciliation?.incomeApproachValue
    );
  }

  // ---- reconciliation -----------------------------------------------------
  writeNumber(ensure(root, PATHS.valuation), '@PropertyAppraisedValueAmount', data?.reconciliation?.indicatedValue);
  writePath(ensure(root, PATHS.valuation), '@AppraisalEffectiveDate', data?.metadata?.effectiveDate);
  writePath(ensure(root, PATHS.reconciliation), '@_SummaryComment', data?.reconciliation?.finalComments);

  // ---- 1004D update/completion -------------------------------------------
  const sourceUpdatePaths = new Set();
  if (is1004D) {
    const update = ensure(root, 'APPRAISAL_UPDATE');
    const isCompletion = updateType === 'CompletionReport';
    update.attrs.AppraisalUpdateIndicator = isCompletion ? 'N' : 'Y';
    update.attrs.AppraisalCompletionCertificateIndicator = isCompletion ? 'Y' : 'N';

    const findSourceField = (suffix) =>
      (Array.isArray(data?.unmappedFields) ? data.unmappedFields : []).find(
        (field) => field?.format === '3.6' && field.path?.endsWith(suffix)
      );
    const sourceComment = isCompletion
      ? findSourceField(
          'VALUATION_COMPLETION/VALUATION_COMPLETION_DETAIL/AppraisalCompletionCommentText'
        )
      : findSourceField('VALUATION_UPDATE/AppraisalUpdateCommentDescription');
    const sourceDate = isCompletion
      ? findSourceField(
          'VALUATION_COMPLETION/VALUATION_COMPLETION_DETAIL/AppraisalCompletionReportEffectiveDate'
        )
      : findSourceField('VALUATION_UPDATE/AppraisalUpdateReportEffectiveDate');
    if (sourceComment?.value) {
      writePath(
        update,
        isCompletion ? '@AppraisalCompletionCertificateComment' : '@AppraisalUpdateComment',
        sourceComment.value
      );
      sourceUpdatePaths.add(sourceComment.path);
    }
    if (sourceDate?.value && !data?.metadata?.effectiveDate) {
      writePath(ensure(root, PATHS.valuation), '@AppraisalEffectiveDate', sourceDate.value);
      sourceUpdatePaths.add(sourceDate.path);
    }

    const defects = data?.improvements?.structures?.[0]?.defects || [];
    if (defects.length) {
      const reconciliation = ensure(root, PATHS.reconciliation);
      const conditionType = defects.some((defect) => defect?.severity === 'Structural')
        ? 'SubjectToRepairs'
        : 'SubjectToCompletion';
      const condition = ensure(reconciliation, '_CONDITION_OF_APPRAISAL');
      condition.attrs._Type = conditionType;
      const repairs = ensure(reconciliation, 'REPAIRS');
      const total = defects.reduce((sum, defect) => sum + (Number(defect?.costToRepair) || 0), 0);
      if (total) repairs.attrs._TotalCostAmount = String(total);
      defects.forEach((defect, index) => {
        const item = ensure(reconciliation, `REPAIRS/REPAIR_ITEM[${index}]`);
        item.attrs._SequenceIdentifier = String(index + 1);
        writePath(item, '@_Description', defect?.description);
        writeNumber(item, '@_CostAmount', defect?.costToRepair);
      });
    }
  }

  // ---- spillover ----------------------------------------------------------
  // A 2.6 addendum block round-trips straight back into the Additional
  // Features comment; everything else is appended below it.
  const directAddendum = (Array.isArray(data?.addenda) ? data.addenda : []).find(
    (addendum) => addendum?.title === form.addendumType
  );
  const spillGroups = collectSpillover(data, form, sourceUpdatePaths);
  const spillText = spillGroups
    .map((group) => formatSpilloverText(group.entries))
    .filter(Boolean)
    .join('\n');
  const commentParts = [directAddendum?.text || '', spillText].filter(Boolean);

  if (commentParts.length) {
    if (options.spilloverToAddendum !== false) {
      const analysis = ensure(root, PATHS.propertyAnalysis);
      analysis.attrs._Type = form.addendumType;
      analysis.attrs._Comment = commentParts.join('\n');
      for (const group of spillGroups) {
        addCombined(report, {
          sourcePaths: group.sourcePaths,
          targetPath: form.addendumCommentPath,
          strategy: 'addendum',
          note: group.note
        });
      }
      if (spillGroups.length) {
        addNote(report, `Spilled ${spillGroups.length} field group(s) into the 1004 Additional Features comment.`);
      }
    } else {
      for (const group of spillGroups) {
        for (const entry of group.entries) {
          addDropped(report, {
            sourcePath: entry.path,
            reason: 'No UAD 2.6 representation and spillover disabled',
            value: entry.value
          });
        }
      }
    }
  }

  // Put back unmapped 2.6 fields at their recorded paths.
  let restored = 0;
  for (const field of Array.isArray(data?.unmappedFields) ? data.unmappedFields : []) {
    if (field?.format !== '2.6' || !field.path) continue;
    if (writePath(root, field.path, field.value)) restored += 1;
  }
  if (restored) addNote(report, `Restored ${restored} unmapped 2.6 field(s) at their original paths.`);

  // UAD 2.6 embeds documents in REPORT/EMBEDDED_FILE. Attachments come in as
  // opaque placeholders and are rehydrated on output, never decoded.
  const attachments = Array.isArray(options.attachments) ? options.attachments : [];
  attachments.forEach((attachment, index) => {
    if (!attachment?.placeholder) return;
    const documentNode = ensure(
      root,
      index === 0 ? 'REPORT/EMBEDDED_FILE/DOCUMENT' : `REPORT/EMBEDDED_FILE/DOCUMENT[${index}]`
    );
    if (attachment.mimeType) documentNode.attrs.MIMETypeIdentifier = attachment.mimeType;
    documentNode.text = attachment.placeholder;
  });

  // Expected 1004 fields that are still blank. Paths are model paths, the same
  // shape the documented contract uses for `missing`.
  if (!data?.subject?.address?.street) {
    addMissing(report, { targetPath: 'subject.address.street' });
  }
  if (data?.reconciliation?.indicatedValue === null || data?.reconciliation?.indicatedValue === undefined) {
    addMissing(report, { targetPath: 'reconciliation.indicatedValue', severity: 'error' });
  }

  const xml = rehydrateBase64(buildXml(root), attachments);
  finalizeReport(report);
  logger.info(`UAD 2.6 composed: ${report.message}`);
  if (report.combined.length) {
    logger.debug(`spilled: ${report.combined.map((entry) => entry.sourcePaths.join(', ')).join(' | ')}`);
  }
  return { xml, report };
}
