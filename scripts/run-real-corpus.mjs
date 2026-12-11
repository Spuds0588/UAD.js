/**
 * Run the fetched real-file corpus and check every file.
 *
 *   node scripts/run-real-corpus.mjs
 *
 * A file passes when it parses, composes in the same format, and parses again
 * with the same mapped sections. A file is unsupported only when the library
 * refuses the document type or format; the manifest records the reason.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { composeUad, detectUadFormat, parseUad } from '../src/index.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT = process.env.UAD_CORPUS_DIR || join(ROOT, 'fixtures/private/real-corpus');
const manifest = JSON.parse(readFileSync(join(OUT, 'manifest.json'), 'utf8'));
const KEYS = [
  'subject',
  'site',
  'neighborhood',
  'improvements',
  'salesComparison',
  'reconciliation',
  'addenda',
  'relationships'
];

const results = [];
for (const file of manifest.files) {
  const xml = readFileSync(join(OUT, file.localPath), 'utf8');
  let status = 'pass';
  let message = '';
  try {
    const parsed = parseUad(xml, { silent: true });
    const target = detectUadFormat(xml) === '3.6' ? '3.6' : '2.6';
    const composed = composeUad(parsed.data, {
      target,
      formType: parsed.formType,
      attachments: parsed.attachments,
      silent: true
    });
    const second = parseUad(composed.xml, { silent: true });
    const diffs = KEYS.filter(
      (key) => JSON.stringify(parsed.data[key]) !== JSON.stringify(second.data[key])
    );
    if (diffs.length) {
      status = 'fail';
      message = `round trip changed ${diffs.join(', ')}`;
    }
  } catch (error) {
    if (/URAR only|unsupported UAD 2\.6 form|unsupported or unknown UAD format/.test(error.message)) {
      status = 'unsupported';
      message = error.message;
    } else {
      status = 'fail';
      message = error.message;
    }
  }
  if (status !== file.expected) {
    message = `expected ${file.expected}, got ${status}: ${message}`;
    status = 'fail';
  }
  results.push({ ...file, status, message });
}

const counts = { pass: 0, unsupported: 0, fail: 0 };
for (const result of results) counts[result.status] += 1;
const expected = { pass: 0, unsupported: 0, fail: 0 };
for (const file of manifest.files) expected[file.expected] += 1;

console.log(
  `Real corpus: ${results.length} files, ${counts.pass} pass, ${counts.unsupported} unsupported, ${counts.fail} fail`
);
for (const source of manifest.sources) {
  const sourceResults = results.filter((result) => result.sourceId === source.id);
  const sourceCounts = { pass: 0, unsupported: 0, fail: 0 };
  for (const result of sourceResults) sourceCounts[result.status] += 1;
  console.log(
    `  ${source.id}: ${sourceResults.length} file(s), ${sourceCounts.pass} pass, ${sourceCounts.unsupported} unsupported, ${sourceCounts.fail} fail`
  );
}
for (const result of results.filter((result) => result.status === 'unsupported')) {
  console.log(`UNSUPPORTED ${result.localPath}: ${result.reason || result.message}`);
}
for (const result of results.filter((result) => result.status === 'fail')) {
  console.log(`FAIL ${result.localPath}: ${result.message}`);
}

if (
  counts.fail !== 0 ||
  counts.pass !== expected.pass ||
  counts.unsupported !== expected.unsupported
) {
  console.error(
    `Expected ${expected.pass} pass, ${expected.unsupported} unsupported, 0 fail.`
  );
  process.exitCode = 1;
}
