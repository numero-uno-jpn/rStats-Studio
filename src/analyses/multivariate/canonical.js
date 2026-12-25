// Canonical correlation: the weighted sums of two sets of columns that go together most closely. Coefficients and correlations
// are those of cancor(), the tests those of manovaSummary() of rStats.js.
import { isNumber, nameOf } from '../figures-shared.js';

/** `code`: what is wrong (`multivariate.problem.*` in i18n/options/multivariate.js). */
export class MultivariateProblem extends Error {
  constructor(code) { super(code); this.code = code; }
}

const diagonal = (values) => values.map((value, i) => values.map((_, j) => (i === j ? value : 0)));

/**
 * Wilks' test that the correlations from place `from` on are all 0. Canonical variates are uncorrelated within a set and between
 * the places, so the sums of squares of the multivariate regression of one set on the other are r² and 1 − r² on the diagonal.
 */
function wilks({ manovaSummary }, cor, from, { n, p, q }) {
  const explained = Array.from({ length: q - from }, (_, i) => (cor[from + i] ?? 0) ** 2);
  const left = explained.map((value) => 1 - value);
  if (!left.every((value) => value > 1e-12)) return null; // an exact relation leaves nothing to test with
  const [H, E] = [{ X: diagonal(explained) }, diagonal(left)];
  const table = manovaSummary({
    formula: 'Y ~ X', responseNames: explained.map((_, i) => `V${i + 1}`), termNames: ['X'], termDf: [p - from], residualDf: n - 1 - p,
    residualSSP: E, termSSP: H, termRoots: { X: explained.map((value, i) => value / left[i]) },
    coefficients: [explained], coefficientNames: ['X'], responseScales: explained.map(() => 1), warnings: [], _residualSSPScaled: E, _termSSPScaled: H,
  }).Wilks;
  const [, lambda, f, df1, df2, pValue] = table.values[0];
  return { lambda, f, df1, df2, p: pValue };
}

export function canonicalCorrelation(dataset, { first, second }, { core, multivariate }) {
  const [xs, ys] = [first, second].map((ids) => (ids ?? []).map((id) => dataset.variables.find((variable) => variable.id === id)).filter(Boolean));
  if (!xs.length || !ys.length) throw new MultivariateProblem('canonicalSets');
  if (xs.some((variable) => ys.includes(variable))) throw new MultivariateProblem('canonicalTwice');
  const places = [...dataset.rows.keys()].filter((i) => [...xs, ...ys].every(({ name }) => isNumber(dataset.rows[i][name])));
  const n = places.length;
  if (n - 1 - xs.length < ys.length || n - 1 - ys.length < xs.length) throw new MultivariateProblem('canonicalFew');
  const matrix = (variables) => places.map((i) => variables.map(({ name }) => Number(dataset.rows[i][name])));
  const [x, y] = [matrix(xs), matrix(ys)];
  const names = [xs, ys].map((set) => set.map(nameOf));
  const fit = multivariate.cancor(x, y, { xNames: names[0], yNames: names[1] });
  // Columns left out of the coefficients: a column says the same as others of its set.
  if (fit.xcoef.values.length !== xs.length || fit.ycoef.values.length !== ys.length) throw new MultivariateProblem('canonicalSame');

  const dims = fit.cor.map((_, k) => k);
  const column = (rows, j) => rows.map((row) => row[j]);
  const sets = [[x, fit.xcoef, fit.xcenter], [y, fit.ycoef, fit.ycenter]].map(([rows, coef, centre], side) => {
    // cancor() gives variates with a sum of squares of 1; the usual ones have a variance of 1.
    const weights = coef.values.map((line) => dims.map((k) => line[k] * Math.sqrt(n - 1)));
    const scores = rows.map((row) => dims.map((k) => row.reduce((sum, value, j) => sum + (value - centre[j]) * weights[j][k], 0)));
    const loadings = names[side].map((_, j) => dims.map((k) => core.cor(column(rows, j), column(scores, k))));
    return { names: names[side], standardized: weights.map((line, j) => line.map((weight) => weight * core.sd(column(rows, j)))), loadings, scores };
  });
  const share = ({ loadings }, k) => core.mean(loadings.map((line) => line[k] ** 2));
  return {
    kind: 'multivariate-cancor', values: fit,
    canonical: {
      n, left: dataset.rows.length - n, total: dataset.rows.length, places, sets,
      dims: dims.map((k) => ({
        r: fit.cor[k], test: wilks(multivariate, fit.cor, k, { n, p: xs.length, q: ys.length }),
        own: sets.map((set) => share(set, k)), byOther: sets.map((set) => share(set, k) * fit.cor[k] ** 2),
      })),
    },
    nObs: n, warnings: fit.warnings,
  };
}
