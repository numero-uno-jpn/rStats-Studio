// The counts with the intervals of the shares, after the exact test of a proportion when there is one.
export function format(result, code, { api, options }) {
  const texts = [result.proportionTest?.values, result.values].filter(Boolean).map((values) => api.formatResult(values, code, options));
  return texts.join('\n\n');
}
