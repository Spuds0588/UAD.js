/**
 * Web Worker compatibility guard.
 *
 * `src/` must run in a Worker and in Node, so it can use no DOM APIs and no
 * Node built-ins, and only the codec may import the XML library.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseUad } from '../src/index.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const SRC = join(HERE, '..', 'src');

function sourceFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? sourceFiles(full) : full.endsWith('.js') ? [full] : [];
  });
}

// Comments may name the APIs we keep out; only executable code is scanned.
const stripComments = (code) =>
  code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

const FILES = sourceFiles(SRC).map((path) => ({
  path: relative(SRC, path).split('\\').join('/'),
  code: stripComments(readFileSync(path, 'utf8'))
}));

const FORBIDDEN = [
  /\bDOMParser\b/,
  /\bXMLSerializer\b/,
  /\bwindow\./,
  /\bdocument\./,
  /\bglobalThis\.document\b/,
  /\brequire\s*\(/,
  /from\s+['"]node:/,
  /from\s+['"](fs|path|os|crypto|worker_threads)['"]/,
  /\bBuffer\b/,
  /\bprocess\./
];

test('src/ contains no DOM or Node-only APIs', () => {
  assert.ok(FILES.length > 0);
  for (const file of FILES) {
    for (const pattern of FORBIDDEN) {
      assert.doesNotMatch(file.code, pattern, `${file.path} must not use ${pattern}`);
    }
  }
});

test('fast-xml-parser is isolated inside src/xml/codec.js', () => {
  const importers = FILES.filter((file) => /from\s+['"]fast-xml-parser['"]/.test(file.code)).map((file) => file.path);
  assert.deepEqual(importers, ['xml/codec.js']);
});

test('the public API runs without browser or Node globals', () => {
  const xml = readFileSync(join(HERE, '..', 'fixtures', 'synthetic', 'uad36-urar-basic.xml'), 'utf8');
  const result = parseUad(xml, { silent: true });
  assert.equal(result.data.subject.address.city, 'Exampleville');
});
