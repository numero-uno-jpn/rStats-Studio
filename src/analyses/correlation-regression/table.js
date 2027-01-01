import { columnsIn } from '../../services/result-names.js';
import { coefficientNames, withNames } from '../coefficient-names.js';
import { columnsOf, nameOfColumn } from '../table-shared.js';
import { robustNote } from '../robust-errors.js';
import { inflationTable } from '../collinearity.js';
import { warningTexts } from '../../services/engine-warnings.js';

/** The correlation when other columns are held equal, beside the one of the same rows without that. */
export function correlationTables(record, { T, t }) {
  const { partial, correlationInfo } = record.result;
  if (!partial) return [];
  const [first, second, others] = [record.options.outcomeVariable, record.options.predictorVariable, partial.adjusted].map((ids) => [ids].flat().map((id) => nameOfColumn(record, id)).join(', '));
  return [{
    id: 'partial',
    title: T('partialCorrelation', { first, second }),
    columns: [
      { key: 'name', label: '', type: 'text' },
      { key: 'r', label: correlationInfo.method === 'spearman' ? 'ρ' : 'r', type: 'ratio' },
      { key: 't', label: 't', type: 'statistic' },
      { key: 'df', label: T('df'), type: 'df' },
      { key: 'p', label: t('p'), type: 'p' },
    ],
    rows: [
      { name: T('partialAdjusted', { names: others }), r: partial.r, t: partial.t, df: partial.df, p: partial.p },
      { name: T('partialPlain'), r: partial.unadjusted.r, t: '', df: '', p: partial.unadjusted.p },
    ],
    notes: [T('partialNote', { n: partial.n }), partial.left > 0 ? T('rowsLeftOut', { n: partial.left }) : ''],
  }];
}

/** The tables of a linear regression: the coefficients and the fit. The values are those of rStats.js. */
export function regressionTables(record, { T, t, format }) {
  const { result } = record;
  // The correlations and the ordinal regression of this section have no tables yet.
  if (result.kind !== 'regression') return [];
  const { values: fit, confidenceInterval: limits, confidenceLevel, robust } = result;
  const variables = columnsOf(record);
  const formula = String(result.formula ?? fit.formula ?? '');
  const columns = columnsIn(record);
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
    if (robust) Object.assign(row, { stdError: robust.stdError[index], statistic: robust.statistic[index], p: robust.p[index], unit: robust.stdError[index] || undefined });
    at += 1;
    return row;
  });
  const leftOut = (fit.dataUsage?.nInput ?? fit.nObs) - (fit.dataUsage?.nUsed ?? fit.nObs);
  // The F test takes the variances as equal, which robust errors are chosen not to.
  const f = robust ? null : fit.fStatistic;
  return [
    {
      id: 'coefficients',
      title: T('coefficients', { name: outcome }),
      columns: [
        { key: 'name', label: T('term'), type: 'text' },
        { key: 'estimate', label: t('estimate'), type: 'estimate', tip: 'coefficient' },
        { key: 'stdError', label: t('stdError'), type: 'estimate' },
        { key: 'interval', label: T('ci', { level }), type: 'interval' },
        { key: 'statistic', label: 't', type: 'statistic' },
        { key: 'p', label: t('p'), type: 'p' },
      ],
      rows,
      notes: [
        robustNote(robust, T, robust?.kind === 'cluster' ? nameOfColumn(record, record.options.regressionClusterVariable) : ''),
        robust && result.emm ? T('errorsNotMeans') : '',
        weights ? T('weights', { name: weights.label || weights.name }) : '',
        leftOut > 0 ? T('rowsLeftOut', { n: leftOut }) : '',
        ...warningTexts(fit.warnings, format.locale),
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
    ...inflationTable(result.inflation, { T, title: T('vif', { name: outcome }), named: (term) => withNames(term, columns) }),
  ];
}
