/**
 * Declarative UAD 2.6 Form 1004 <-> canonical UAD 3.6 JSON mapping tables.
 *
 * UAD 2.6 is a MISMO 2.6 "Property Information Valuation Response" instance:
 * the domain values live in element attributes, not child elements. These
 * paths follow the GSE Appendix B data-point XPaths, normalized to the
 * VALUATION_RESPONSE root.
 */

export const FORM_1004 = {
  formType: '1004',
  formTypeCode: 'FNM1004',
  reportContentName: 'Uniform Residential Appraisal Report',
  addendumType: 'AdditionalFeatures',
  addendumCommentPath: 'PROPERTY/PROPERTY_ANALYSIS@_Comment'
};

/** Extension container shared by the comparison grid fields. */
export const COMPARISON_DETAIL_PATH =
  'COMPARISON_DETAIL_EXTENSION/COMPARISON_DETAIL_EXTENSION_SECTION/COMPARISON_DETAIL_EXTENSION_SECTION_DATA/COMPARISON_DETAIL';

/** Subject property type lives in the UAD property extension. */
export const PROPERTY_TYPE_PATH =
  'PROPERTY/PROPERTY_EXTENSION/PROPERTY_EXTENSION_SECTION/PROPERTY_EXTENSION_SECTION_DATA/PROPERTY_TYPE';

/** Comparable view and location live in their own extension containers. */
export const COMPARISON_VIEW_DETAIL_PATH =
  'COMPARISON_VIEW_DETAIL_EXTENSION/COMPARISON_VIEW_DETAIL_EXTENSION_SECTION/COMPARISON_VIEW_DETAIL_EXTENSION_SECTION_DATA/COMPARISON_VIEW_DETAIL';
export const COMPARISON_LOCATION_DETAIL_PATH =
  'COMPARISON_LOCATION_DETAIL_EXTENSION/COMPARISON_LOCATION_DETAIL_EXTENSION_SECTION/COMPARISON_LOCATION_DETAIL_EXTENSION_SECTION_DATA/COMPARISON_LOCATION_DETAIL';

/** UAD 2.6 GSE property type <-> canonical 3.6 property type. */
export const PROPERTY_TYPE_26_TO_36 = {
  Detached: 'SingleFamily',
  Attached: 'SingleFamily',
  Condominium: 'Condo',
  Cooperative: 'Cooperative',
  PUD: 'PUD',
  ManufacturedHome: 'ManufacturedHome',
  TwoToFourUnit: 'MultiFamily'
};

export const PROPERTY_TYPE_36_TO_26 = {
  SingleFamily: 'Detached',
  Condo: 'Condominium',
  Cooperative: 'Cooperative',
  PUD: 'PUD',
  ManufacturedHome: 'ManufacturedHome',
  MultiFamily: 'TwoToFourUnit'
};

export const PATHS = {
  report: 'REPORT',
  lender: 'PARTIES/LENDER',
  borrowerName:
    'PARTIES/BORROWER/BORROWER_EXTENSION/BORROWER_EXTENSION_SECTION/BORROWER_EXTENSION_SECTION_DATA/BORROWER_NAME',
  amc:
    'PARTIES/MANAGEMENT_COMPANY_EXTENSION/MANAGEMENT_COMPANY_EXTENSION_SECTION/MANAGEMENT_COMPANY_EXTENSION_SECTION_DATA/MANAGEMENT_COMPANY',
  appraiser: 'PARTIES/APPRAISER',
  appraiserLicense: 'PARTIES/APPRAISER/APPRAISER_LICENSE',
  property: 'PROPERTY',
  legalDescription: 'PROPERTY/_LEGAL_DESCRIPTION',
  parcel: 'PROPERTY/_IDENTIFICATION/PROPERTY_IDENTIFICATION_EXTENSION/PROPERTY_IDENTIFICATION_EXTENSION_SECTION/PROPERTY_IDENTIFICATION_EXTENSION_SECTION_DATA/PARCEL_IDENTIFIER',
  salesContract: 'PROPERTY/SALES_CONTRACT',
  neighborhood: 'PROPERTY/NEIGHBORHOOD',
  site: 'PROPERTY/SITE',
  structure: 'PROPERTY/STRUCTURE',
  propertyAnalysis: 'PROPERTY/PROPERTY_ANALYSIS',
  salesComparison: 'VALUATION_METHODS/SALES_COMPARISON',
  costAnalysis: 'VALUATION_METHODS/COST_ANALYSIS',
  incomeAnalysis: 'VALUATION_METHODS/INCOME_ANALYSIS',
  valuation: 'VALUATION',
  reconciliation: 'VALUATION/_RECONCILIATION',
  comparableSale: 'VALUATION_METHODS/SALES_COMPARISON/COMPARABLE_SALE'
};

/** Neighborhood built-up ranges: canonical 3.6 enum <-> 2.6 enum. */
export const BUILT_UP_36_TO_26 = {
  Over75: 'Over75Percent',
  '25To75': '25To75Percent',
  Under25: 'Under25Percent'
};

export const BUILT_UP_26_TO_36 = {
  Over75Percent: 'Over75',
  '25To75Percent': '25To75',
  Under25Percent: 'Under25'
};

/** Ratings, location types and zoning compliance use the same words. */
export const PASS_THROUGH_ENUMS = {
  locationType: ['Urban', 'Suburban', 'Rural'],
  zoningCompliance: ['Legal', 'LegalNonconforming', 'Illegal', 'NoZoning'],
  condition: ['C1', 'C2', 'C3', 'C4', 'C5', 'C6'],
  quality: ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6']
};

/**
 * 3.6 structure types that UAD 2.6 cannot hold. They spill to the addendum.
 * @param {string} structureType
 */
export function isSpillOnlyStructure(structureType) {
  return structureType !== 'PrimaryDwelling';
}

/** '2.1' (2 full + 1 half bath) -> 2.5 bathrooms. */
export function parseBathroomCount(value) {
  if (value === null || value === undefined || String(value).trim() === '') return null;
  const text = String(value).trim();
  const [whole, fraction] = text.split('.');
  const full = Number(whole) || 0;
  const half = fraction && fraction[0] !== '0' ? 1 : 0;
  return full + half * 0.5;
}

/** 2.5 bathrooms -> '2.1'. */
export function formatBathroomCount(value) {
  const total = Number(value);
  if (!Number.isFinite(total)) return '';
  const full = Math.floor(total);
  const half = total - full >= 0.5 ? 1 : 0;
  return half ? `${full}.1` : String(full);
}

/** ISO '2024-01-15' -> 2.6 grid 'MM/YY' ('01/24'). */
export function toShortDate(isoDate) {
  const m = /^(\d{4})-(\d{2})/.exec(String(isoDate || '').trim());
  if (!m) return '';
  return `${m[2]}/${m[1].slice(2)}`;
}

/** 2.6 grid 'MM/YY' -> ISO 'YYYY-MM' (day is not carried by 2.6). */
export function fromShortDate(shortDate) {
  const m = /^(\d{2})\/(\d{2}|\d{4})$/.exec(String(shortDate || '').trim());
  if (!m) return '';
  const year = m[2].length === 2 ? `20${m[2]}` : m[2];
  return `${year}-${m[1]}`;
}
