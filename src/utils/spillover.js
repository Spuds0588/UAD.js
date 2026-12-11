/**
 * Addendum spillover: the lossless escape hatch.
 *
 * In 3.6 -> 2.6 conversions, domain fields that have no 2.6 data point are
 * appended to the target's additional-comments text instead of being dropped.
 * Attachments, xlink attributes, base64 payloads and empty values are NEVER
 * spilled.
 */
import { B64_TOKEN_PREFIX } from '../xml/codec.js';
import { isEmptyValue } from './path.js';
import { previewValue } from '../model/report.js';

const MAX_SPILL_LENGTH = 2000;

/** Paths/values that must never reach a text addendum. */
export function isExcludedSpill(path, value) {
  if (isEmptyValue(value)) return true;
  const text = String(value);
  if (text.includes(B64_TOKEN_PREFIX)) return true;
  if (text.length > MAX_SPILL_LENGTH) return true;
  const lowered = String(path).toLowerCase();
  if (lowered.includes('xlink')) return true;
  if (lowered.endsWith('mismoversionid')) return true;
  if (lowered.endsWith('.base64') || lowered.endsWith('.placeholder')) return true;
  if (lowered.endsWith('.mimetype')) return true;
  return false;
}

/** Human label for a spillover entry: 'Site feature topography'. */
export function spillLabel(path) {
  const last = String(path).split('.').pop() || String(path);
  const cleaned = last
    .replace(/\[\d+\]/g, '')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/^./, (char) => char.toUpperCase());
  return cleaned;
}

/**
 * Turn entries into a clean, deterministic addendum block.
 * @param {{ path: string, value: unknown }[]} entries
 * @returns {string}
 */
export function formatSpilloverText(entries) {
  return entries
    .filter((entry) => !isExcludedSpill(entry.path, entry.value))
    .map((entry) => `${spillLabel(entry.path)}: ${previewValue(entry.value)}`)
    .join('\n');
}

/** Append text to an addendum list, merging with a matching title. */
export function appendToAddendum(addenda, title, text) {
  if (!text || text.trim() === '') return addenda;
  const existing = addenda.find((entry) => entry.title === title);
  if (existing) {
    existing.text = existing.text ? `${existing.text}\n${text}` : text;
  } else {
    addenda.push({ title, text });
  }
  return addenda;
}
