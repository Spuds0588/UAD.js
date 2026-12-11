/**
 * Uad36Record: the single canonical intermediate representation.
 *
 * All parsing writes this shape and all composing reads it. Adapters NEVER
 * convert 2.6 <-> 3.6 directly.
 *
 * Values are exact strings (or numbers where a field is a measurement) so
 * money, ratings and padded identifiers survive untouched.
 */

/** Deep clone of a JSON-safe value. */
function clone(value) {
  if (Array.isArray(value)) return value.map(clone);
  if (value !== null && typeof value === 'object') {
    const out = {};
    for (const [key, value2] of Object.entries(value)) out[key] = clone(value2);
    return out;
  }
  return value;
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/** Merge `init` over `base`: objects merge, arrays and scalars replace. */
function merge(base, init) {
  if (!isPlainObject(init)) return init === undefined ? clone(base) : init;
  const out = isPlainObject(base) ? clone(base) : {};
  for (const [key, value] of Object.entries(init)) {
    out[key] = isPlainObject(value) && isPlainObject(out[key]) ? merge(out[key], value) : clone(value);
  }
  return out;
}

/** A blank canonical record, used for defaults and as a shape reference. */
export function uad36Defaults() {
  return {
    metadata: {
      sourceFormat: '3.6',
      appraisalId: '',
      formType: 'URAR',
      effectiveDate: '',
      reportDate: ''
    },
    assignment: {
      lenderName: '',
      lenderAddress: '',
      amcName: '',
      borrowerNames: [],
      appraiser: { name: '', licenseId: '', licenseType: '', state: '', companyName: '' },
      contract: { salePrice: null, contractDate: '', isArmLength: null, concessionAmount: null }
    },
    subject: {
      address: { street: '', unit: '', city: '', state: '', zip: '', county: '' },
      legalDescription: '',
      parcelId: '',
      // 'SingleFamily' | 'Condo' | 'Cooperative' | 'PUD' | 'MultiFamily' | 'ManufacturedHome'
      propertyType: '',
      unitCount: null,
      condo: { projectName: '', hoaDues: null, hoaPeriod: '', unitsInProject: null, projectPhase: '' },
      manufactured: { hudTag: '', serialNumber: '', titleNumber: '', foundationType: '' },
      rentSchedule: []
    },
    site: {
      areaSqFt: null,
      areaDescription: '',
      zoningCode: '',
      zoningCompliance: ''
    },
    neighborhood: {
      name: '',
      locationType: '',
      builtUp: '',
      propertyValuesTrend: '',
      marketTrend: {
        months: null,
        medianSalePrice: null,
        daysOnMarket: null,
        supplyMonths: null,
        activeListings: null,
        totalSales: null
      }
    },
    improvements: {
      overallQuality: '',
      overallCondition: '',
      structures: []
    },
    salesComparison: {
      comments: '',
      comparables: []
    },
    reconciliation: {
      indicatedValue: null,
      salesComparisonValue: null,
      costApproachValue: null,
      incomeApproachValue: null,
      asIsCondition: '',
      finalComments: ''
    },
    addenda: [],
    relationships: [],
    unmappedFields: []
  };
}

/**
 * A blank comparable row with the primary grid columns.
 * Parsers fill it; callers can build one for a new record.
 */
export function comparableDefaults() {
  return {
    index: null,
    address: { street: '', city: '', state: '', zip: '' },
    salePrice: null,
    saleDate: '',
    saleType: '',
    dataSource: '',
    verificationSource: '',
    glaSqFt: null,
    bedrooms: null,
    bathrooms: null,
    yearBuilt: null,
    lotSizeSqFt: null,
    garageSpaces: null,
    basementFinishedSqFt: null,
    view: '',
    location: '',
    condition: '',
    quality: '',
    netAdjustment: null,
    adjustedSalePrice: null,
    proximityMiles: null,
    weight: null
  };
}

/**
 * Create a comparable row, merged over the defaults.
 * @param {object} [init] Partial comparable.
 */
export function createComparable(init = {}) {
  return merge(comparableDefaults(), init);
}

/**
 * Create a canonical record, merged over the defaults.
 * @param {object} [init] Partial record.
 */
export function createUad36Record(init = {}) {
  return merge(uad36Defaults(), init);
}
