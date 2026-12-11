/**
 * Safe helpers for reading and writing nested plain objects.
 *
 * Paths use dot notation with optional array indexes:
 *   'subject.address.city'
 *   'improvements.structures[0].yearBuilt'
 */

export function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/** Split a path string into segments. Accepts 'a.b[0].c'. */
export function toSegments(path) {
  return String(path)
    .split('.')
    .filter(Boolean)
    .flatMap((part) => {
      const out = [];
      const re = /^([^[\]]+)((?:\[\d+\])*)$/;
      const m = re.exec(part);
      if (!m) return [part];
      out.push(m[1]);
      for (const idx of m[2].matchAll(/\[(\d+)\]/g)) out.push(Number(idx[1]));
      return out;
    });
}

/** Read a nested value. Returns undefined when a step is missing. */
export function getPath(source, path, fallback) {
  let current = source;
  for (const segment of toSegments(path)) {
    if (current === null || current === undefined) return fallback;
    current = current[segment];
  }
  return current === undefined ? fallback : current;
}

/** Write a nested value, creating objects or arrays as needed. */
export function setPath(target, path, value) {
  const segments = toSegments(path);
  let current = target;
  for (let i = 0; i < segments.length - 1; i += 1) {
    const key = segments[i];
    const nextKey = segments[i + 1];
    if (current[key] === null || typeof current[key] !== 'object') {
      current[key] = typeof nextKey === 'number' ? [] : {};
    }
    current = current[key];
  }
  current[segments[segments.length - 1]] = value;
  return target;
}

/** True when a value carries no information. */
export function isEmptyValue(value) {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string') return value.trim() === '';
  if (Array.isArray(value)) return value.length === 0;
  return false;
}

/**
 * Flatten every non-empty leaf of an object into `{ path, value }` pairs.
 * Arrays are walked with their index in the path.
 */
export function flattenLeaves(source, basePath = '', out = []) {
  if (source === null || source === undefined) return out;
  if (Array.isArray(source)) {
    source.forEach((item, index) => flattenLeaves(item, `${basePath}[${index}]`, out));
    return out;
  }
  if (typeof source === 'object') {
    for (const [key, value] of Object.entries(source)) {
      flattenLeaves(value, basePath ? `${basePath}.${key}` : key, out);
    }
    return out;
  }
  if (!isEmptyValue(source)) out.push({ path: basePath, value: source });
  return out;
}
