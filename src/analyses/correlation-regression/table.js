import { columnPositions } from '../../services/result-names.js';
import { columnsOf } from '../table-shared.js';

/** The text of a formula with the names of the columns instead of v1, v2, … (their position in the data). */
function withNames(text, columns) {
  return String(text).replace(/(?<![\p{L}\p{N}_.])v(\d+)(?![\p{L}\p{N}_.])/gu, (short, position) => {
    const variable = columns.get(Number(position));
    return variable ? variable.label || variable.name : short;
  }).replace(/^factor\((.*)\)$/, '$1');
}

/** The parts of a term, "v1:log(v2)" → ["v1", "log(v2)"]: a colon within parentheses separates nothing. */
function partsOf(term) {
  const parts = [''];
  let depth = 0;
  for (const letter of term) {
    if (letter === '(') depth += 1;
    if (letter === ')') depth -= 1;
    if (letter === ':' && depth === 0) parts.push(''); else parts[parts.length - 1] += letter;
  }
  return parts;
}

/** The category (or the number of the contrast) of each part of a coefficient's name; null when it cannot be read. */
function levelsOf(name, parts, choices) {
  const [part, ...others] = parts;
  if (!name.startsWith(part)) return null;
  const rest = name.slice(part.length);
  for (const choice of choices(part)) {
    if (!rest.startsWith(choice)) continue;
    const left = rest.slice(choice.length);
    if (!others.length) { if (left === '') return [choice]; continue; }
    const found = left.startsWith(':') ? levelsOf(left.slice(1), others, choices) : null;
    if (found) return [choice, ...found];
  }
  return null;
}

/** What each coefficient of a linear model is: the name of its row, with the reference category where there is one. */
export function coefficientNames(fit, columns, T) {
  const xlevels = fit.formulaInfo?.xlevels ?? {};
  const contrasts = fit.fitOptions?.contrasts ?? {};
  const treatment = (part) => (contrasts[part] ?? 'contr.treatment') === 'contr.treatment';
  // The longest first: "ab" is not the category "a" followed by something else.
  const choices = (part) => (xlevels[part] ? [...xlevels[part].map(String), ...xlevels[part].map((_, i) => String(i + 1))].sort((a, b) => b.length - a.length) : ['']);
  return fit.coefNames.map((name, index) => {
    if (name === '(Intercept)') return T('intercept');
    const term = fit.termLabels?.[fit.assign?.[index] - 1];
    const parts = term ? partsOf(term) : [];
    const levels = term ? levelsOf(name, parts, choices) : null;
    if (!levels) return withNames(name, columns);
    // Without an intercept a factor has a coefficient for every category, whatever its contrasts.
    const [part] = parts;
    const everyCategory = parts.length === 1 && xlevels[part]?.length === fit.assign.filter((item) => item === fit.assign[index]).length;
    const texts = parts.map((one, i) => withNames(one, columns) + (levels[i] ? `: ${treatment(one) || everyCategory ? '' : `${T('contrast')} `}${levels[i]}` : ''));
    // A factor on its own, whose first category has no coefficient, is compared with that category.
    const first = xlevels[part]?.[0];
    const reference = parts.length === 1 && levels[0] && treatment(part) && !everyCategory;
    return texts.join(' × ') + (reference ? ` (${T('reference', { level: first })})` : '');
  });
}

/** The tables of a linear regression: the coefficients and the fit. The values are those of rStats.js. */
export function regressionTables(record, { T, t }) {
  const { result } = record;
  // The correlations and the ordinal regression of this section have no tables yet.
  if (result.kind !== 'regression') return [];
  const { values: fit, confidenceInterval: limits, confidenceLevel } = result;
  const variables = columnsOf(record);
  const formula = String(result.formula ?? fit.formula ?? '');
  const columns = columnPositions(record, formula);
  const outcome = withNames(formula.split('~')[0].trim(), columns) || t('dependent');
  const names = coefficientNames(fit, columns, T);
  const level = Number((100 * confidenceLevel).toFixed(4)).toLocaleString(record.tableLocale);
  const weights = record.options?.regressionWeights && variables.find((variable) => variable.id === record.options.regressionWeights);
  let at = 0;
  const rows = fit.coefNames.map((_, index) => {
    // rStats.js leaves a coefficient that cannot be estimated out of the table of coefficients.
    if (!Number.isFinite(fit.coefficients?.[index])) return { name: names[index], estimate: t('notEstimable') };
    const { estimate, stdError, tValue, pValue } = fit.coefTable;
    const row = { name: names[index], estimate: estimate[at], stdError: stdError[at], interval: [limits?.lower?.[index], limits?.upper?.[index]], statistic: tValue[at], p: pValue[at], unit: stdError[at] || undefined };
    at += 1;
    return row;
  });
  const leftOut = (fit.dataUsage?.nInput ?? fit.nObs) - (fit.dataUsage?.nUsed ?? fit.nObs);
  const f = fit.fStatistic;
  return [
    {
      id: 'coefficients',
      title: T('coefficients', { name: outcome }),
      columns: [
        { key: 'name', label: T('term'), type: 'text' },
        { key: 'estimate', label: t('estimate'), type: 'estimate' },
        { key: 'stdError', label: t('stdError'), type: 'estimate' },
        { key: 'interval', label: T('ci', { level }), type: 'interval' },
        { key: 'statistic', label: 't', type: 'statistic' },
        { key: 'p', label: t('p'), type: 'p' },
      ],
      rows,
      notes: [
        weights ? T('weights', { name: weights.label || weights.name }) : '',
        leftOut > 0 ? T('rowsLeftOut', { n: leftOut }) : '',
        ...(fit.warnings ?? []).map(String),
      ],
    },
    {
      id: 'fit',
      title: T('fit', { name: outcome }),
      columns: [
        { key: 'n', label: 'n', type: 'integer' },
        { key: 'rSquared', label: 'R²', type: 'ratio' },
        { key: 'adjusted', label: T('adjustedR2'), type: 'ratio' },
        { key: 'sigma', label: t('residualStandardError'), type: 'estimate' },
        ...(f ? [
          { key: 'f', label: 'F', type: 'statistic' }, { key: 'df1', label: `${T('df')} 1`, type: 'df' }, { key: 'df2', label: `${T('df')} 2`, type: 'df' }, { key: 'p', label: t('p'), type: 'p' },
        ] : [{ key: 'df2', label: t('dfResidual'), type: 'df' }]),
      ],
      rows: [{ n: fit.nObs, rSquared: fit.rSquared, adjusted: fit.adjRSquared, sigma: fit.sigma, f: f?.value, df1: f?.numdf, df2: f?.dendf ?? fit.dfResidual, p: fit.fPValue }],
      notes: [],
    },
  ];
}
