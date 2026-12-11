/**
 * uad.js public API.
 *
 *   parseUad(xml, options)          XML        -> { data, attachments, report }
 *   composeUad(data, options)       data       -> { xml, report }
 *   convertUad(xml, options)        XML        -> XML (via the canonical model)
 *   detectUadFormat(xml)            XML        -> '3.6' | '2.6' | 'custom' | 'unknown'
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
 * @returns {'3.6'|'2.6'|'custom'|'unknown'}
 */
export function detectUadFormat(xml) {
  if (typeof xml !== 'string' || xml.trim() === '') return 'unknown';
  // The first element decides; a 3.6 file also nests a VALUATION_RESPONSE.
  const rootName = (/<(?!\?|!)([A-Za-z_][\w.:-]*)/.exec(xml) || [])[1] || '';
  if (rootName === 'VALUATION_RESPONSE') return '2.6';
  if (rootName === 'MESSAGE') {
    const reference = /MISMOReferenceModelIdentifier\s*=\s*"([^"]+)"/.exec(xml);
    if (!reference || reference[1].startsWith('3.6')) return '3.6';
    return 'custom';
  }
  return 'unknown';
}

/**
 * Parse any supported UAD XML into the canonical record.
 * @param {string} xml
 * @param {{ sourceFormat?: '2.6'|'3.6', debug?: boolean, silent?: boolean }} [options]
 */
export function parseUad(xml, options = {}) {
  const logger = createLogger('detect', options);
  const format = options.sourceFormat || detectUadFormat(xml);
  logger.info(`format detected: ${format}`);
  if (format === '3.6') return parseUad36(xml, options);
  if (format === '2.6') return parseUad26(xml, options);
  throw new Error(`uad.js: unsupported or unknown UAD format (${format}).`);
}

/**
 * Compose a canonical record into XML.
 * @param {object} data Uad36Record
 * @param {{ target?: '2.6'|'3.6', formType?: string, attachments?: object[],
 *   spilloverToAddendum?: boolean, report?: object, debug?: boolean }} [options]
 */
export function composeUad(data, options = {}) {
  const target = options.target || '3.6';
  // 3.6 output is always the URAR; `formType` only selects the 2.6 form.
  if (target === '3.6') return composeUad36(data, { ...options, formType: 'URAR' });
  if (target === '2.6') {
    let formType = options.formType || data?.metadata?.formType || '1004';
    // 'URAR' is the 3.6 name of the same form as 2.6 Form 1004.
    if (formType === 'URAR') formType = '1004';
    if (!formByType(formType)) {
      throw new Error(
        `uad.js: unsupported UAD 2.6 form "${formType}" (use 1004, 1073, 1025, 1004C or 1004MC).`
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
