/**
 * Isolated XML codec.
 *
 * This is the ONLY module allowed to import an XML library. Everything else
 * works on the normalized node tree below:
 *
 *   { name: 'PROPERTY', attrs: { ValuationUseType: 'SubjectProperty' },
 *     children: [ ...elements ], text: '' }
 *
 * Rules:
 * - No DOM (DOMParser/XMLSerializer), no Node built-ins. Web Worker safe.
 * - Values stay exact strings: parseTagValue/parseAttributeValue are off so
 *   money, ratings and padded identifiers never become JS numbers.
 * - Base64 payloads are pre-stripped into tokens and rehydrated on output, so
 *   a 30MB image never sits inside the JSON model.
 */
import { XMLParser } from 'fast-xml-parser';
import { createLogger } from '../utils/logger.js';

const log = createLogger('codec');

const TEXT = '#text';
const ATTRS = ':@';
const COMMENT = '#comment';
const DECLARATION = '?xml';

export const XML_DECLARATION = '<?xml version="1.0" encoding="UTF-8"?>';
export const B64_TOKEN_PREFIX = '@@UADJS_B64_';
export const B64_TOKEN_SUFFIX = '@@';

const SEGMENT_RE = /^([^[\]]+)(?:\[(\d+)\])?$/;

/** Build a node tree element. */
export function makeElement(name, attrs = {}, text = '', children = []) {
  return { name, attrs: { ...attrs }, text, children };
}

function convertNodes(nodes) {
  const elements = [];
  let text = '';
  for (const item of nodes) {
    if (item === null || typeof item !== 'object') continue;
    if (item[TEXT] !== undefined) {
      const value = item[TEXT];
      if (typeof value === 'string') text += value;
      else if (value && value[TEXT] !== undefined) text += String(value[TEXT]);
      continue;
    }
    if (item[COMMENT] !== undefined || item[DECLARATION] !== undefined) continue;
    const rawName = Object.keys(item).find((key) => key !== ATTRS && key !== TEXT && key !== COMMENT);
    if (!rawName) continue;
    // Namespace prefixes are structural. Keep the local name so a prefixed
    // document parses into the same model as a default-namespace document.
    const name = rawName.includes(':') ? rawName.slice(rawName.indexOf(':') + 1) : rawName;
    const converted = convertNodes(item[rawName] || []);
    elements.push(makeElement(name, item[ATTRS] || {}, converted.text, converted.elements));
  }
  return { elements, text };
}

/**
 * Parse XML text into a normalized node tree.
 * @param {string} xml
 * @returns {{ declaration: string, root: object }}
 */
export function parseXml(xml) {
  if (typeof xml !== 'string' || xml.trim() === '') {
    throw new Error('uad.js: XML input must be a non-empty string.');
  }
  if (xml.includes('\u0000')) {
    throw new Error('uad.js: malformed XML (null byte in input).');
  }
  const parser = new XMLParser({
    preserveOrder: true,
    ignoreAttributes: false,
    attributeNamePrefix: '',
    textNodeName: TEXT,
    trimValues: true,
    parseTagValue: false,
    parseAttributeValue: false,
    processEntities: true,
    allowBooleanAttributes: true,
    // Real UAD files nest about 30 levels. The library default of 100 is too
    // low for generated stress files; 1000 still stops a runaway document.
    maxNestedTags: 1000
  });
  let parsed;
  try {
    parsed = parser.parse(xml);
  } catch (error) {
    // fast-xml-parser can throw a raw TypeError on truncated input. Always
    // give the caller a uad.js error it can recognise.
    throw new Error(`uad.js: malformed XML (${error.message}).`);
  }
  const converted = convertNodes(parsed);
  if (converted.elements.length !== 1) {
    throw new Error('uad.js: malformed XML (multiple root elements).');
  }
  const root = converted.elements[0];
  if (!root) throw new Error('uad.js: malformed payload, no root element found.');
  return { declaration: XML_DECLARATION, root };
}

const TEXT_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;' };
const ATTR_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

export function escapeText(value) {
  return String(value).replace(/[&<>]/g, (char) => TEXT_ESCAPES[char]);
}

export function escapeAttribute(value) {
  return String(value).replace(/[&<>"]/g, (char) => ATTR_ESCAPES[char]);
}

function openTag(node) {
  const attrs = Object.entries(node.attrs || {})
    .filter(([, value]) => value !== null && value !== undefined && value !== '')
    .map(([key, value]) => ` ${key}="${escapeAttribute(value)}"`)
    .join('');
  return `<${node.name}${attrs}`;
}

function writeNode(node, depth, out, indent) {
  const pad = indent.repeat(depth);
  if (node.children && node.children.length > 0) {
    out.push(`${pad}${openTag(node)}>`);
    for (const child of node.children) writeNode(child, depth + 1, out, indent);
    out.push(`${pad}</${node.name}>`);
    return;
  }
  const text = node.text === undefined || node.text === null ? '' : String(node.text).trim();
  if (text === '') {
    out.push(`${pad}${openTag(node)}/>`);
    return;
  }
  out.push(`${pad}${openTag(node)}>${escapeText(text)}</${node.name}>`);
}

/**
 * Serialize a node tree back to XML text.
 * @param {object} root
 * @param {{ declaration?: string|null, pretty?: boolean }} [options]
 */
export function buildXml(root, options = {}) {
  const declaration = options.declaration === undefined ? XML_DECLARATION : options.declaration;
  const pretty = options.pretty !== false;
  const out = [];
  if (declaration) out.push(declaration);
  writeNode(root, 0, out, pretty ? '  ' : '');
  return pretty ? `${out.join('\n')}\n` : out.join('');
}

/* -------------------------------------------------------------------------- */
/* Tree queries                                                                */
/* -------------------------------------------------------------------------- */

export function elementsOf(node) {
  return (node && node.children) || [];
}

/** First direct child element with this name. */
export function getChild(node, name) {
  if (!node || !node.children) return null;
  return node.children.find((child) => child.name === name) || null;
}

/** All direct child elements with this name. */
export function getChildren(node, name) {
  if (!node || !node.children) return [];
  return node.children.filter((child) => child.name === name);
}

/** Depth-first search for the first element with this name. */
export function findElement(node, name) {
  if (!node) return null;
  if (node.name === name) return node;
  for (const child of elementsOf(node)) {
    const hit = findElement(child, name);
    if (hit) return hit;
  }
  return null;
}

/** Depth-first search for every element with this name. */
export function findElements(node, name, out = []) {
  if (!node) return out;
  for (const child of elementsOf(node)) {
    if (child.name === name) out.push(child);
    findElements(child, name, out);
  }
  return out;
}

/** Depth-first search for the first element that matches a predicate. */
export function findWhere(node, predicate) {
  if (!node) return null;
  for (const child of elementsOf(node)) {
    if (predicate(child)) return child;
    const hit = findWhere(child, predicate);
    if (hit) return hit;
  }
  return null;
}

/** All elements matching a predicate. */
export function findAllWhere(node, predicate, out = []) {
  for (const child of elementsOf(node)) {
    if (predicate(child)) out.push(child);
    findAllWhere(child, predicate, out);
  }
  return out;
}

export function textOf(node) {
  if (!node) return '';
  return (node.text === undefined || node.text === null ? '' : String(node.text)).trim();
}

/** Text of a direct child element ('' when missing). */
export function childText(node, name) {
  return textOf(getChild(node, name));
}

export function attrOf(node, name, fallback = '') {
  if (!node || !node.attrs) return fallback;
  const value = node.attrs[name];
  return value === undefined || value === null ? fallback : String(value);
}

export function hasAttribute(node, name) {
  return Boolean(node && node.attrs && node.attrs[name] !== undefined);
}

/** Set text on an element; `null`/`''` clears it. */
export function setText(node, value) {
  node.text = value === null || value === undefined ? '' : String(value);
  return node;
}

function matchSegment(node, segment) {
  const m = SEGMENT_RE.exec(segment);
  if (!m) return null;
  return { name: m[1], index: m[2] === undefined ? 0 : Number(m[2]) };
}

/** Find (or create) the element addressed by one path segment. */
function ensureSegment(parent, segment) {
  const matched = matchSegment(parent, segment);
  if (!matched) return null;
  const found = parent.children.filter((child) => child.name === matched.name);
  while (found.length <= matched.index) {
    const created = makeElement(matched.name);
    parent.children.push(created);
    found.push(created);
  }
  return found[matched.index];
}

export function splitPath(path) {
  const at = path.lastIndexOf('@');
  if (at === -1) return { segments: path.split('/').filter(Boolean), attribute: null };
  return { segments: path.slice(0, at).split('/').filter(Boolean), attribute: path.slice(at + 1) };
}

/**
 * Read a value by slash path from `root`, e.g. 'PARTIES/LENDER@_UnparsedName'.
 * Without an `@` it returns the element text.
 */
export function readPath(root, path) {
  const { segments, attribute } = splitPath(path);
  let current = root;
  for (const segment of segments) {
    const matched = matchSegment(current, segment);
    if (!matched) return null;
    const found = current.children.filter((child) => child.name === matched.name);
    current = found[matched.index];
    if (!current) return null;
  }
  return attribute ? (current.attrs[attribute] ?? null) : textOf(current);
}

/** Find (or create) the element addressed by a slash path. */
export function ensurePath(root, path) {
  const { segments } = splitPath(path);
  let current = root;
  for (const segment of segments) {
    current = ensureSegment(current, segment);
    if (!current) return null;
  }
  return current;
}

/**
 * Write a value by slash path. Empty values are skipped, so a blank model
 * field never creates an empty XML element.
 * @returns {boolean} true when something was written
 */
export function writePath(root, path, value) {
  if (value === null || value === undefined || String(value).trim() === '') return false;
  const { segments, attribute } = splitPath(path);
  let current = root;
  for (const segment of segments) {
    current = ensureSegment(current, segment);
    if (!current) return false;
  }
  if (attribute) current.attrs[attribute] = String(value);
  else setText(current, value);
  return true;
}

/* -------------------------------------------------------------------------- */
/* Base64 guardrail                                                            */
/* -------------------------------------------------------------------------- */

function guessMimeType(xml, index) {
  const start = Math.max(0, index - 400);
  const lookBehind = xml.slice(start, index);
  const matches = [...lookBehind.matchAll(/<MIMETypeIdentifier>\s*([^<]+?)\s*<\/MIMETypeIdentifier>/g)];
  if (matches.length) return matches[matches.length - 1][1];
  return '';
}

/**
 * Replace long Base64 blobs with opaque tokens and collect them as
 * attachments. The XML text stays small; the blobs are never decoded.
 * @param {string} xml
 * @param {{ minBase64Length?: number }} [options]
 * @returns {{ xml: string, attachments: object[] }}
 */
export function stripBase64(xml, options = {}) {
  const minLength = options.minBase64Length ?? 512;
  const attachments = [];
  const stripped = xml.replace(/>([A-Za-z0-9+/=\s]{64,})</g, (match, body, offset) => {
    if (body.includes(' ')) return match;
    const compact = body.replace(/\s+/g, '');
    if (compact.length < minLength || compact.length % 4 !== 0) return match;
    // Base64 with no '+' or '/' is indistinguishable from plain letters, so
    // only accept it when the enclosing element names itself as binary data.
    const tagName =
      (/([A-Za-z_][\w.:-]*)[^<>]*>\s*$/.exec(xml.slice(Math.max(0, offset - 200), offset + 1)) || [])[1] || '';
    const looksBinary = /[+/=]/.test(compact) || /(Data|Document|Image|File|Base64|Embedded|Object)/i.test(tagName);
    if (!looksBinary) return match;
    const index = attachments.length;
    const placeholder = `${B64_TOKEN_PREFIX}${index}${B64_TOKEN_SUFFIX}`;
    attachments.push({
      id: `attachment-${index + 1}`,
      placeholder,
      mimeType: guessMimeType(xml, offset),
      length: compact.length,
      base64: compact
    });
    return `>${placeholder}<`;
  });
  if (attachments.length) log.info(`extracted ${attachments.length} base64 attachment(s) from XML`);
  return { xml: stripped, attachments };
}

/** A tag name with a `[n]` suffix when its parent repeats that tag. */
function segmentIn(parent, node) {
  const same = parent.children.filter((child) => child.name === node.name);
  return same.length > 1 ? `${node.name}[${same.indexOf(node)}]` : node.name;
}

/**
 * Collect every leaf value and attribute of `scope` that no mapping consumed.
 * Paths are relative to `scope`, which is what lets a composer put values back.
 * @param {object} scope Root of the subtree to scan.
 * @param {Set<object>} consumed Elements already accounted for by a mapping.
 * @param {{ format?: string, excludeAttribute?: (name: string) => boolean,
 *   consumedAttributes?: Map<object, Set<string>> }} [options]
 */
export function collectUnmappedFields(scope, consumed, options = {}) {
  const format = options.format || '';
  const consumedAttributes = options.consumedAttributes || null;
  const excludeAttribute =
    options.excludeAttribute ||
    ((name) => name === 'xmlns' || name.startsWith('xmlns:') || name.startsWith('xlink:'));
  const fields = [];

  const walk = (node, path) => {
    if (!consumed.has(node)) {
      const mappedAttrs = consumedAttributes ? consumedAttributes.get(node) : null;
      for (const [name, value] of Object.entries(node.attrs || {})) {
        if (excludeAttribute(name)) continue;
        if (mappedAttrs && mappedAttrs.has(name)) continue;
        fields.push({ path: `${path}@${name}`, label: name, value: String(value), format });
      }
    }
    if (node.children.length === 0) {
      const value = textOf(node);
      // Base64 placeholders are kept so composing can put the payload back.
      if (value && !consumed.has(node)) {
        fields.push({ path, label: node.name, value, format });
      }
      return;
    }
    for (const child of node.children) walk(child, `${path}/${segmentIn(node, child)}`);
  };

  for (const child of scope.children) walk(child, segmentIn(scope, child));
  return fields;
}

/** Put Base64 payloads back into composed XML. */
export function rehydrateBase64(xml, attachments = []) {
  if (!attachments || attachments.length === 0) return xml;
  let out = xml;
  for (const attachment of attachments) {
    if (!attachment || !attachment.placeholder) continue;
    out = out.split(attachment.placeholder).join(attachment.base64);
  }
  return out;
}
