/** Formatted output for one locale (see analyses/registry.js): rStats.js format() of the metareg fit, without the exponentiate option (it has no values on the ratio scale). */
export function format(result, code, { api }) {
  return api.formatResult(result.values, code);
}
