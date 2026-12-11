/**
 * uad.js public API.
 *
 *   parseUad(xml, options)          XML        -> { data, attachments, report }
 *   composeUad(data, options)       data       -> { xml, report }
 *   convertUad(xml, options)        XML        -> XML (via the canonical model)
 *   detectUadFormat(xml)            XML        -> '3.6' | '3.5'..'3.0' | '2.6' | 'custom' | 'unknown'
 *   detectUadForm(data)             model      -> '1004' | '1073' | '1025' | '1004C' | '1004MC'
 *
 * Everything is string in / string out so the same code runs in a browser, a
 * Web Worker and Node.js.
 */
import { composeUad26 } from './adapters/uad26/form1004/compose.js';
import { parseUad26 } from './adapters/uad26/form1004/parse.js';
import { formByType } from './adapters/uad26/forms.js';
import { composeUad36 } from './adapters/uad36/compose.js';
import { parseUad36 } from './adapters/uad36/parse.js';
import { createLogger } from './utils/logger.js';

export { createUad36Record, uad36Defaults } from './model/uad36.js';
export { createReport, finalizeReport } from './model/report.js';
export { createLogger } from './utils/logger.js';
export { parseXml, buildXml, stripBase64, rehydrateBase64 } from './xml/codec.js';

/**
 * Detect which UAD format an XML string uses.
 * @param {string} xml
 * @returns {'3.6'|'3.5'|'3.4'|'3.3'|'3.2'|'3.1'|'3.0'|'2.6'|'custom'|'unknown'}
 */
export function detectUadFormat(xml) {
  if (typeof xml !== 'string' || xml.trim() === '') return 'unknown';
  // The first element decides; a 3.6 file also nests a VALUATION_RESPONSE.
  const rootName = (/<(?!\?|!)([A-Za-z_][\w.:-]*)/.exec(xml) || [])[1] || '';
  const localName = rootName.includes(':') ? rootName.slice(rootName.indexOf(':') + 1) : rootName;
  if (localName === 'VALUATION_RESPONSE') return '2.6';
  if (localName === 'MESSAGE') {
    const reference = /MISMOReferenceModelIdentifier\s*=\s*"([^"]+)"/.exec(xml);
    if (!reference) return '3.6';
    const [major, minor] = reference[1].split('.');
    const version = major === '3' ? Number(minor) : NaN;
    if (!Number.isInteger(version) || version < 0 || version > 6) return 'custom';
    if (version === 6) return '3.6';
    // MISMO 3.0-3.5 support covers appraisal responses, which contain a
    // VALUATION_RESPONSE. Other 3.x messages stay unsupported.
    return /<(?:[\w.-]+:)?VALUATION_RESPONSE[\s>]/.test(xml) ? `3.${version}` : 'custom';
  }
  return 'unknown';
}

/**
 * Parse any supported UAD XML into the canonical record.
 * @param {string} xml
 * @param {{ sourceFormat?: '2.6'|'3.0'|'3.1'|'3.2'|'3.3'|'3.4'|'3.5'|'3.6', debug?: boolean, silent?: boolean }} [options]
 */
export function parseUad(xml, options = {}) {
  const logger = createLogger('detect', options);
  const format = options.sourceFormat || detectUadFormat(xml);
  logger.info(`format detected: ${format}`);
  if (format === '3.6' || /^3\.[0-5]$/.test(format)) {
    return parseUad36(xml, { ...options, sourceFormat: format });
  }
  if (format === '2.6') return parseUad26(xml, options);
  throw new Error(`uad.js: unsupported or unknown UAD format (${format}).`);
}

/**
 * Compose a canonical record into XML.
 * @param {object} data Uad36Record
 * @param {{ target?: '2.6'|'3.6', formType?: string, attachments?: object[],
 *   spilloverToAddendum?: boolean, report?: object, debug?: boolean }} [options]
 */
/**
 * Pick the UAD 2.6 form for a canonical record. A 3.6 URAR covers every
 * property type, so the type decides the 2.6 form.
 * @param {object} data Uad36Record
 * @returns {string} '1004' | '1073' | '1025' | '1004C' | '1004MC'
 */
export function detectUadForm(data) {
  const formType = data?.metadata?.formType;
  if (formType && formType !== 'URAR') return formType;
  const propertyType = data?.subject?.propertyType;
  const unitCount = data?.subject?.unitCount ?? 0;
  if (propertyType === 'Condo') return '1073';
  if (propertyType === 'ManufacturedHome') return '1004C';
  if (
    propertyType === 'MultiFamily' ||
    ((propertyType === '' || propertyType === 'SingleFamily') && unitCount > 1)
  ) {
    return '1025';
  }
  return '1004';
}

export function composeUad(data, options = {}) {
  const target = options.target || '3.6';
  // A 2.6 file can declare a form the library does not support (2055, 1075).
  // Parsing keeps its values, but composing must not relabel it.
  const supportedSourceForms = new Set([
    'FNM1004',
    'FNM1073',
    'FNM1025',
    'FNM1004C',
    'FNM1004MC',
    'FNM1004D',
    'FNM442'
  ]);
  const sourceFormCode = data?.metadata?.sourceFormCode;
  if (sourceFormCode && !supportedSourceForms.has(sourceFormCode)) {
    throw new Error(
      `uad.js: source form ${sourceFormCode} is not supported (use 1004, 1073, 1025, 1004C, 1004MC or 1004D).`
    );
  }
  if (target === '3.6') {
    // A 2.6 URAR converts into the 3.6 URAR model. A 2.6 1004D update or
    // completion report keeps its purpose, and a 3.6 update or completion
    // report keeps its own document type.
    const sourceFormType = data?.metadata?.formType;
    const formType =
      data?.metadata?.sourceFormat === '2.6'
        ? sourceFormType === 'AppraisalUpdate' || sourceFormType === 'CompletionReport'
          ? sourceFormType
          : 'URAR'
        : options.formType || sourceFormType || 'URAR';
    return composeUad36(data, { ...options, formType });
  }
  if (target === '2.6') {
    let formType = options.formType || data?.metadata?.formType || '1004';
    // 'URAR' is the 3.6 name of the same form as 2.6 Form 1004. UAD 3.6 has
    // one URAR for every property type, so pick the 2.6 form from the type.
    if (formType === 'URAR') formType = detectUadForm(data);
    if (!formByType(formType)) {
      throw new Error(
        `uad.js: unsupported UAD 2.6 form "${formType}" (use 1004, 1073, 1025, 1004C, 1004MC or 1004D).`
      );
    }
    return composeUad26(data, { ...options, formType });
  }
  throw new Error(`uad.js: unsupported target format "${target}" (use "2.6" or "3.6").`);
}

/**
 * One-call file-in / file-out conversion.
 * @param {string} xml
 * @param {{ target?: '2.6'|'3.6', formType?: string, spilloverToAddendum?: boolean,
 *   debug?: boolean, silent?: boolean }} [options]
 */
export function convertUad(xml, options = {}) {
  const parsed = parseUad(xml, options);
  const { xml: outXml, report } = composeUad(parsed.data, {
    ...options,
    report: parsed.report,
    attachments: parsed.attachments
  });
  return { xml: outXml, data: parsed.data, attachments: parsed.attachments, report };
}
