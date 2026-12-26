/** An ordinal regression as its tables need it: the summary has no measures of the fit, and no intervals. */
export const ordinalParts = ({ fit, summary, confint }) => [fit, summary, confint].filter(Boolean);

/** Formatted output for one locale (see analyses/registry.js). */
export function format(result, code, { api }) {
  return result.kind === 'ordinal-regression'
    ? api.formatResult(result.summary, code)
    : [result.robust?.tests, result.values].filter(Boolean).map((part) => api.formatResult(part, code)).join('\n\n');
}
