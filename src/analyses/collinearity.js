// Variance inflation factors of the terms of a model, as car::vif in R: det(R of the term) · det(R of the others) / det(R),
// where R is the correlation matrix of the coefficients. The covariances and determinants are those of rStats.js.

/**
 * fit: with assign (0 for an intercept) and termLabels; covariance: the matrix of its
 * coefficients, in their order. Returns [{ term (label in the formula), df, value }], or null where the factors have no meaning
 * or cannot be calculated: fewer than two terms, products of columns, coefficients that were not estimated.
 */
export function inflationFactors({ fit, covariance, det }) {
  const { assign = [], termLabels = [] } = fit;
  const used = assign.flatMap((term, at) => (term > 0 ? [at] : []));
  if (new Set(used.map((at) => assign[at])).size < 2 || termLabels.some((label) => label.includes(':'))) return null;
  if (assign.length !== covariance?.length || !used.every((at) => Number.isFinite(covariance[at][at]) && covariance[at][at] > 0)) return null;
  const correlations = (rows) => rows.map((i) => rows.map((j) => (i === j ? 1 : covariance[i][j] / Math.sqrt(covariance[i][i] * covariance[j][j]))));
  const whole = det(correlations(used));
  const found = [...new Set(used.map((at) => assign[at]))].map((term) => {
    const own = used.filter((at) => assign[at] === term);
    const others = used.filter((at) => assign[at] !== term);
    return { term: termLabels[term - 1], df: own.length, value: (det(correlations(own)) * det(correlations(others))) / whole };
  });
  return found.every(({ value }) => Number.isFinite(value) && value > 0) ? found : null;
}

/** The factors of a linear or generalized linear model; null instead of an error, as they only accompany the model. */
export function modelInflation(api, fit) {
  if (!fit.assign?.includes(0)) return null;
  try {
    return inflationFactors({ fit, covariance: api.tests.vcovHC(fit, { type: 'const' }).vcov, det: api.core.det });
  } catch { return null; }
}

/** The table of the factors; `named(text)` writes the names of the columns into a term. None for a record made before. */
export function inflationTable(found, { T, title, named }) {
  if (!found?.length) return [];
  const several = found.some(({ df }) => df > 1);
  return [{
    id: 'vif', title,
    columns: [
      { key: 'name', label: T('term'), type: 'text' },
      ...(several ? [{ key: 'df', label: T('df'), type: 'df' }] : []),
      { key: 'value', label: several ? 'GVIF' : 'VIF', type: 'statistic' },
      ...(several ? [{ key: 'scaled', label: 'GVIF^(1/(2·df))', type: 'statistic' }] : []),
    ],
    rows: found.map(({ term, df, value }) => ({ name: named(term), df, value, scaled: value ** (1 / (2 * df)) })),
    notes: [T('vifNote'), several ? T('vifSeveral') : ''],
  }];
}
