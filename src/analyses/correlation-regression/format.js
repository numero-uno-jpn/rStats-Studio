/** Formatted output for one locale (see analyses/registry.js). */
export function format(result, code, { api }) {
  return result.kind === 'ordinal-regression'
    ? api.formatResult(result.summary, code)
    : api.formatResult(result.values, code);
}
