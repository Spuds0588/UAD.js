/**
 * TranslationReport: the audit trail for every parse, compose and convert.
 *
 * Nothing is dropped, merged or coerced without an entry here. Consumers read
 * `report.message` for a one-line summary and the arrays for detail.
 */

/** @typedef {{ sourcePath: string, reason: string, valuePreview: string }} DroppedField */
/** @typedef {{ sourcePaths: string[], targetPath: string, strategy: 'addendum'|'concat'|'coerced', note: string }} CombinedField */
/** @typedef {{ targetPath: string, severity: 'warn'|'error' }} MissingField */

const PREVIEW_LIMIT = 120;

/** Preview any value as a short, single-line string. */
export function previewValue(value) {
  let text;
  if (value === null || value === undefined) text = '';
  else if (typeof value === 'object') {
    try {
      text = JSON.stringify(value);
    } catch {
      text = String(value);
    }
  } else {
    text = String(value);
  }
  text = text.replace(/\s+/g, ' ').trim();
  return text.length > PREVIEW_LIMIT ? `${text.slice(0, PREVIEW_LIMIT)}…` : text;
}

/**
 * Create an empty report.
 * @param {{ sourceFormat?: string|null, targetFormat?: string|null }} [init]
 */
export function createReport(init = {}) {
  return {
    sourceFormat: init.sourceFormat ?? null,
    targetFormat: init.targetFormat ?? null,
    formType: init.formType ?? null,
    dropped: [],
    combined: [],
    missing: [],
    notes: [],
    message: ''
  };
}

export function addDropped(report, { sourcePath, reason = 'No target representation', value }) {
  report.dropped.push({ sourcePath, reason, valuePreview: previewValue(value) });
  return report;
}

export function addCombined(report, { sourcePaths, targetPath, strategy = 'addendum', note = '' }) {
  report.combined.push({ sourcePaths: [].concat(sourcePaths), targetPath, strategy, note });
  return report;
}

export function addMissing(report, { targetPath, severity = 'warn' }) {
  report.missing.push({ targetPath, severity });
  return report;
}

export function addNote(report, note) {
  report.notes.push(String(note));
  return report;
}

/** Build the human-readable summary and return the report. */
export function finalizeReport(report) {
  const source = report.sourceFormat ? `UAD ${report.sourceFormat}` : 'UAD source';
  const target = report.targetFormat ? `UAD ${report.targetFormat}` : 'UAD target';
  const form = report.formType ? ` (${report.formType})` : '';
  const spilled = report.combined.filter((entry) => entry.strategy === 'addendum').length;
  const combinedNonSpill = report.combined.length - spilled;
  const parts = [
    `${report.dropped.length} dropped`,
    `${spilled} spilled to addendum`,
    `${combinedNonSpill} combined`,
    `${report.missing.length} missing`
  ];
  report.message = `Converted ${source} -> ${target}${form}: ${parts.join(', ')}.`;
  return report;
}
