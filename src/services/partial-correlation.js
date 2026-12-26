// The correlation of two columns when others are held equal: of the values (Pearson) or of their ranks (Spearman). The coefficient
// is partialR of rStats.js; its test is that of the second column in the linear model with the others.
import { orderedLevels } from './data-definitions.js';
import { categoryName, formulaName } from './formula-words.js';

const isBlank = (value) => value === null || value === undefined || value === '';
const isNumber = (value) => !isBlank(value) && Number.isFinite(Number(value));
const isCategory = (variable) => ['nominal', 'ordinal'].includes(variable.role) || !['number', 'integer'].includes(variable.type);

/** The two columns are the same once the others are known, or too few rows are left. */
export class PartialCorrelationProblem extends Error {}

/**
 * Returns { n, left, r, t, df, p, unadjusted: { r, p } }: `unadjusted` is of the same rows, `left` counts the other ones.
 * `core`, `tests`: rStats.js; `first`, `second`, `others`: variables of the data.
 */
export function partialCorrelation({ core, tests, rows, first, second, others, method, alternative }) {
  const used = rows.filter((row) => [first, second].every(({ name }) => isNumber(row[name])) && others.every((variable) => (isCategory(variable) ? !isBlank(row[variable.name]) : isNumber(row[variable.name]))));
  const own = (values) => (method === 'spearman' ? core.rank(values) : values);
  const numbers = (variable) => own(used.map((row) => Number(row[variable.name])));
  const [x, y] = [numbers(first), numbers(second)];
  // A category enters as a yes or no for each of its values but the first.
  const adjusted = others.flatMap((variable) => {
    if (!isCategory(variable)) return [{ name: formulaName(variable.name), values: numbers(variable) }];
    const cells = used.map((row) => String(row[variable.name]));
    return orderedLevels(variable, used.map((row) => row[variable.name])).map(String).filter((level) => cells.includes(level)).slice(1)
      .map((level) => ({ name: categoryName(variable.name, level), values: cells.map((cell) => Number(cell === level)) }));
  });
  const [xName, yName] = [first, second].map(({ name }) => formulaName(name));
  const data = { [xName]: x, [yName]: y, ...Object.fromEntries(adjusted.map(({ name, values }) => [name, values])) };
  let fit, r;
  try {
    fit = tests.lm(`${xName} ~ ${[yName, ...adjusted.map(({ name }) => name)].join(' + ')}`, data);
    r = tests.partialR(used.map((_, i) => [x[i], y[i], ...adjusted.map(({ values }) => values[i])]), 0, 1);
  } catch (error) { throw new PartialCorrelationProblem(error.message); }
  // A column that the others already tell has no coefficient, and there is nothing left to compare.
  if (!(fit.dfResidual > 0) || !Number.isFinite(r) || fit.coefficients.some((value) => !Number.isFinite(value))) throw new PartialCorrelationProblem('');
  const t = fit.coefTable.tValue[1];
  const df = fit.dfResidual;
  const p = alternative === 'two.sided' ? fit.coefTable.pValue[1] : core.pt(t, df, { lowerTail: alternative === 'less' });
  const plain = tests.corTest(x, y, { method: 'pearson', alternative });
  return { n: used.length, left: rows.length - used.length, r, t, df, p, unadjusted: { r: plain.estimate, p: plain.pValue } };
}
