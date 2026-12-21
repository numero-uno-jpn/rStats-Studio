/** Formatted output for one locale (see analyses/registry.js): rStats.js format(), the cumulative table. */
export function format(result, code, { api, options }) {
  return api.formatResult(result.kind === 'meta-cumulative' ? result.cumulative : result.values, code, options);
}
