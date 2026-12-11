/**
 * The local anonymizer must remove names, addresses and identifiers and leave
 * a file that still parses.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseUad } from '../src/index.js';

test('anonymizer removes names, addresses and identifiers', () => {
  const dir = mkdtempSync(join(tmpdir(), 'uad-anon-'));
  const out = join(dir, 'anon.xml');
  try {
    execFileSync(process.execPath, ['scripts/anonymize.mjs', 'fixtures/synthetic/uad36-urar-basic.xml', out], {
      cwd: process.cwd(),
      stdio: 'pipe'
    });
    const xml = readFileSync(out, 'utf8');

    assert.ok(!xml.includes('123 Synthetic Way'), 'street is replaced');
    assert.ok(!xml.includes('Dana Appraiser'), 'appraiser name is replaced');
    assert.ok(!xml.includes('000-11-222'), 'parcel ID is replaced');
    assert.ok(!xml.includes('CR-000111'), 'license ID is replaced');
    assert.ok(xml.includes('Example St'), 'a synthetic street is present');

    const parsed = parseUad(xml, { silent: true });
    assert.equal(parsed.sourceFormat, '3.6');
    assert.equal(parsed.data.subject.address.city, 'Exampleville');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
