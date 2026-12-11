/**
 * Fetch the public real-file corpus into a local, gitignored folder.
 *
 *   node scripts/fetch-real-corpus.mjs
 *   UAD_CORPUS_DIR=/tmp/uad-corpus node scripts/fetch-real-corpus.mjs
 *
 * The source list and provenance live in scripts/real-corpus.json. The script
 * downloads every URL, extracts the requested XML files, and writes a
 * manifest.json that scripts/run-real-corpus.mjs reads.
 */
import { execFileSync } from 'node:child_process';
import {
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync
} from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SOURCES = JSON.parse(readFileSync(join(ROOT, 'scripts/real-corpus.json'), 'utf8'));
const OUT = process.env.UAD_CORPUS_DIR || join(ROOT, 'fixtures/private/real-corpus');

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) out.push(...walk(path));
    else out.push(path);
  }
  return out;
}

function matches(rel, include) {
  return include.some((pattern) => {
    if (pattern === '**/*.xml') return rel.toLowerCase().endsWith('.xml');
    return rel === pattern || basename(rel) === pattern;
  });
}

function expectedFor(source, rel) {
  if (source.id === 'gse-appendix-d') {
    return /(?:AU1_|CR1_|CR2_)/.test(rel) ? 'unsupported' : 'pass';
  }
  if (source.id === '247apps-uad-mismo') {
    return rel.endsWith('xml_v3.4_2019.xml') ? 'unsupported' : 'pass';
  }
  return 'pass';
}

function reasonFor(source, rel) {
  if (source.id === 'gse-appendix-d' && /(?:AU1_|CR1_|CR2_)/.test(rel)) {
    return 'Appraisal update or completion report; v1 covers the URAR only.';
  }
  if (source.id === '247apps-uad-mismo' && rel.endsWith('xml_v3.4_2019.xml')) {
    return 'MISMO 3.4 loan-application sample; v1 covers UAD 2.6 and 3.6.';
  }
  if (source.id === 'mismo-va-1805') {
    return 'MISMO 3.6 VA Form 26-1805 sample; parses and round-trips, but is not a UAD URAR.';
  }
  return '';
}

async function download(url, dest) {
  const response = await fetch(url, { redirect: 'follow' });
  if (!response.ok) throw new Error(`GET ${url} -> ${response.status} ${response.statusText}`);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, Buffer.from(await response.arrayBuffer()));
}

function unzip(zipPath, dest) {
  mkdirSync(dest, { recursive: true });
  try {
    execFileSync('unzip', ['-oq', zipPath, '-d', dest], { stdio: 'pipe' });
  } catch (error) {
    throw new Error(
      `unzip failed for ${zipPath}. Install unzip and retry. ${error.message}`
    );
  }
}

/** The GSE packages contain one nested zip per scenario. */
function extractNested(dir) {
  for (const path of walk(dir)) {
    if (!path.toLowerCase().endsWith('.zip')) continue;
    const dest = `${path.slice(0, -4)}-extracted`;
    unzip(path, dest);
    extractNested(dest);
  }
}

const files = [];
const temp = join(tmpdir(), `uad-real-corpus-${process.pid}-${Date.now()}`);
mkdirSync(temp, { recursive: true });

try {
  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(OUT, { recursive: true });

  for (const source of SOURCES.sources) {
    const sourceDir = join(OUT, source.id);
    mkdirSync(sourceDir, { recursive: true });

    for (const [index, url] of source.urls.entries()) {
      const name = basename(new URL(url).pathname) || `source-${index}`;
      const downloadPath = join(temp, source.id, `${index}-${name}`);
      await download(url, downloadPath);

      if (source.archive === 'zip') {
        const extractDir = join(temp, source.id, `${index}-extract`);
        unzip(downloadPath, extractDir);
        extractNested(extractDir);
        for (const path of walk(extractDir)) {
          const rel = relative(extractDir, path);
          if (!matches(rel, source.include)) continue;
          const dest = join(sourceDir, rel);
          mkdirSync(dirname(dest), { recursive: true });
          writeFileSync(dest, readFileSync(path));
          files.push({
            sourceId: source.id,
            sourceName: source.name,
            sourceUrl: url,
            archivePath: rel,
            localPath: relative(OUT, dest),
            format: source.format,
            exercises: source.exercises,
            expected: expectedFor(source, rel),
            reason: reasonFor(source, rel)
          });
        }
      } else {
        const dest = join(sourceDir, name);
        writeFileSync(dest, readFileSync(downloadPath));
        files.push({
          sourceId: source.id,
          sourceName: source.name,
          sourceUrl: url,
          archivePath: name,
          localPath: relative(OUT, dest),
          format: source.format,
          exercises: source.exercises,
          expected: expectedFor(source, name),
          reason: reasonFor(source, name)
        });
      }
    }
  }

  const manifest = {
    generatedAt: new Date().toISOString(),
    sources: SOURCES.sources,
    files
  };
  writeFileSync(join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2));
  console.log(`Fetched ${files.length} file(s) from ${SOURCES.sources.length} source(s) into ${OUT}`);
} finally {
  // Some archives preserve read-only modes. Make the temp tree writable
  // before removing it; a cleanup failure must not fail the fetch.
  try {
    execFileSync('chmod', ['-R', 'u+rwX', temp], { stdio: 'pipe' });
  } catch {}
  try {
    rmSync(temp, { recursive: true, force: true });
  } catch {}
}
