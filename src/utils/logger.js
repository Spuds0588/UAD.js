/**
 * Scoped console diagnostics for uad.js.
 *
 * Every module logs through this helper so testers can paste console output
 * straight into a bug report. Prefixes look like `[uad-js:parse]`.
 *
 * Web Worker safe: no DOM, no Node built-ins.
 */

/**
 * @param {string} scope Short scope name, e.g. 'parse', 'compose', 'detect'.
 * @param {{ debug?: boolean, silent?: boolean }} [options]
 */
export function createLogger(scope, options = {}) {
  const verbose = options.debug === true;
  const silent = options.silent === true;
  const prefix = `[uad-js:${scope}]`;
  return {
    /** High-level lifecycle milestone. Always shown unless silent. */
    info(...args) {
      if (!silent) console.log(prefix, ...args);
    },
    /** Field-by-field detail. Only with `options.debug === true`. */
    debug(...args) {
      if (!silent && verbose) console.log(prefix, ...args);
    },
    /** Recoverable problem worth a warning. */
    warn(...args) {
      if (!silent) console.warn(prefix, ...args);
    }
  };
}
