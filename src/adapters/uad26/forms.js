/**
 * UAD 2.6 form registry.
 *
 * Every supported 2.6 form shares the VALUATION_RESPONSE structure. The
 * registry names the form code, the report title, and the addendum container.
 * Form-specific fields are handled in the shared parse/compose modules.
 */
import { PROPERTY_TYPE_26_TO_36, PROPERTY_TYPE_36_TO_26 } from './form1004/mapping.js';

export const FORMS = {
  '1004': {
    formType: '1004',
    formTypeCode: 'FNM1004',
    reportContentName: 'Uniform Residential Appraisal Report',
    addendumType: 'AdditionalFeatures',
    addendumCommentPath: 'PROPERTY/PROPERTY_ANALYSIS@_Comment'
  },
  '1073': {
    formType: '1073',
    formTypeCode: 'FNM1073',
    reportContentName: 'Individual Condominium Unit Appraisal Report',
    addendumType: 'AdditionalFeatures',
    addendumCommentPath: 'PROPERTY/PROPERTY_ANALYSIS@_Comment'
  },
  '1025': {
    formType: '1025',
    formTypeCode: 'FNM1025',
    reportContentName: 'Small Residential Income Property Appraisal Report',
    addendumType: 'AdditionalFeatures',
    addendumCommentPath: 'PROPERTY/PROPERTY_ANALYSIS@_Comment',
    propertyTypeMap26: { ...PROPERTY_TYPE_26_TO_36, TwoToFourUnit: 'MultiFamily' },
    propertyTypeMap36: { ...PROPERTY_TYPE_36_TO_26, MultiFamily: 'TwoToFourUnit' }
  },
  '1004C': {
    formType: '1004C',
    formTypeCode: 'FNM1004C',
    reportContentName: 'Manufactured Home Appraisal Report',
    addendumType: 'AdditionalFeatures',
    addendumCommentPath: 'PROPERTY/PROPERTY_ANALYSIS@_Comment'
  },
  '1004MC': {
    formType: '1004MC',
    formTypeCode: 'FNM1004MC',
    reportContentName: 'Market Conditions Addendum to the Appraisal Report',
    addendumType: 'AdditionalFeatures',
    addendumCommentPath: 'PROPERTY/PROPERTY_ANALYSIS@_Comment'
  }
};

/** Find a form by its 2.6 AppraisalFormType code (e.g. FNM1025). */
export function formByCode(code) {
  return Object.values(FORMS).find((form) => form.formTypeCode === code) || null;
}

/** Find a form by its short type (e.g. 1025). */
export function formByType(type) {
  return FORMS[type] || null;
}
