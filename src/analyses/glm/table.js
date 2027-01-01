import { columnsIn } from '../../services/result-names.js';
import { describeCoefficients, withNames } from '../coefficient-names.js';
import { nameOfColumn, ratioUnit } from '../table-shared.js';
import { inflationTable } from '../collinearity.js';
import { robustNote } from '../robust-errors.js';
import { createResultFormatter } from '../../services/result-table.js';
import { subgroupTable } from '../subgroup-output.js';
import { warningTexts } from '../../services/engine-warnings.js';

/** What the exponential of a coefficient is (a key of i18n/result-tables.js); null for a link without a ratio. */
export function ratioOf({ family, link, y }, offset = '') {
  const binomial = /binomial/.test(family) && !/^negative/i.test(family);
  if (link === 'logit') return 'oddsRatio';
  if (link !== 'log') return null;
  if (binomial) return 'riskRatio';
  // The mean of a yes or no is its risk; with an offset (the time of observation) it stays a rate.
  if (/poisson/i.test(family) && !offset && y?.length && y.every((value) => value === 0 || value === 1)) return 'riskRatio';
  return /poisson|^negative/i.test(family) ? 'rateRatio' : 'meanRatio';
}

/** The tables of a generalized linear model: the coefficients and the fit. The values are those of rStats.js. */
export function glmTables(record, { T, t, format = createResultFormatter(record.tableLocale) }) {
  const { result, options = {}, tableLocale: locale } = record;
  const { values: summary, fit, confint, confintError, robust, grouped } = result;
  const formula = String(fit.formula ?? '');
  const columns = columnsIn(record);
  const response = withNames(formula.split('~')[0].trim(), columns) || t('dependent');
  const outcome = grouped ? `${response} / ${nameOfColumn(record, grouped.totals)}` : response;
  const ratio = ratioOf(fit, options.glmOffset);
  // rStats.js gives the values of the coefficients that can be estimated, in the order of the pivots.
  const pivots = fit.qr?.pivot?.slice(0, summary.estimate.length) ?? summary.estimate.map((_, index) => index);
  const rows = describeCoefficients(fit, columns, T).map(({ name, compares }, index) => {
    const at = pivots.indexOf(index);
    if (at < 0) return { name, estimate: t('notEstimable') };
    const [estimate, stdError] = [summary.estimate[at], robust ? robust.stdError[index] : summary.stdError[at]];
    const limits = confint ? [confint.lower[at], confint.upper[at]] : null;
    return {
      name, estimate, stdError, limits, statistic: robust ? robust.statistic[index] : summary.statistic[at], p: robust ? robust.p[index] : summary.pValue[at], unit: stdError || undefined,
      ...(ratio && compares ? { ratio: Math.exp(estimate), ratioLimits: limits?.map((limit) => (Number.isFinite(limit) ? Math.exp(limit) : limit)), ratioUnit: ratioUnit(Math.exp(estimate), stdError) } : {}),
    };
  });
  const level = Number(100 * Number(options.glmConfidence ?? 0.95)).toLocaleString(locale, { maximumFractionDigits: 4 });
  const leftOut = (fit.dataUsage?.nInput ?? fit.fittedValues.length) - (fit.dataUsage?.nUsed ?? fit.fittedValues.length);
  const [weights, offset] = [grouped ? '' : options.glmWeights, options.glmOffset].map((id) => (id ? nameOfColumn(record, id) : ''));
  return [
    {
      id: 'coefficients',
      title: T(ratio === 'oddsRatio' ? 'logistic' : 'glm', { name: outcome }),
      columns: [
        { key: 'name', label: T('term'), type: 'text' },
        { key: 'estimate', label: t('estimate'), type: 'estimate', ...(ratio ? { tip: 'logCoefficient' } : fit.link === 'identity' ? { tip: 'coefficient' } : {}) },
        { key: 'stdError', label: t('stdError'), type: 'estimate' },
        ...(ratio ? [{ key: 'ratio', label: T(ratio), type: 'estimate', unit: 'ratioUnit' }] : []),
        ...(confint ? [{ key: ratio ? 'ratioLimits' : 'limits', label: T('ci', { level }), type: 'interval', unit: ratio ? 'ratioUnit' : 'unit' }] : []),
        { key: 'statistic', label: !robust && /^t/.test(summary.statisticName) ? 't' : 'z', type: 'statistic' },
        { key: 'p', label: t('p'), type: 'p' },
      ],
      rows,
      notes: [
        `${t('glmFamily')}: ${fit.family}, ${t('glmLink')}: ${fit.link}`,
        grouped ? T('groupedRows', { events: grouped.events, n: grouped.n }) : '',
        grouped && Number.isFinite(grouped.dispersion) && fit.family === 'binomial' ? T('groupedSpread', { value: format.number(grouped.dispersion, 2) }) : '',
        result.event ? T('modelledValue', { name: outcome, ...result.event }) : '',
        robustNote(robust, T, robust?.kind === 'cluster' ? nameOfColumn(record, options.glmClusterVariable) : ''),
        confint && !robust ? T(`ciBy.${options.glmConfintTest === 'Rao' ? 'Rao' : 'LRT'}`) : '',
        confint && !robust ? T('glmWaldP') : '',
        confintError ? `⚠ ${t('glmConfintUnavailable')} ${confintError}` : '',
        weights ? T('weights', { name: weights }) : '',
        offset ? T('offset', { name: offset }) : '',
        leftOut > 0 ? T('rowsLeftOut', { n: leftOut }) : '',
        fit.converged === false ? `⚠ ${T('notConverged')}` : '',
        ...warningTexts([...(fit.warnings ?? []), ...(summary.warnings ?? [])], format.locale),
      ],
    },
    {
      id: 'fit',
      title: T('fit', { name: outcome }),
      columns: [
        { key: 'n', label: 'n', type: 'integer' },
        { key: 'nullDeviance', label: t('nullDeviance'), type: 'statistic' },
        { key: 'dfNull', label: T('df'), type: 'df' },
        { key: 'deviance', label: t('deviance'), type: 'statistic' },
        { key: 'dfResidual', label: T('df'), type: 'df' },
        // The quasi families have no likelihood.
        ...(Number.isFinite(fit.aic) ? [{ key: 'aic', label: 'AIC', type: 'statistic' }] : []),
      ],
      rows: [{ n: fit.dataUsage?.nUsed ?? fit.fittedValues.length, nullDeviance: fit.nullDeviance, dfNull: fit.dfNull, deviance: fit.deviance, dfResidual: fit.dfResidual, aic: fit.aic }],
      notes: [],
    },
    ...inflationTable(result.inflation, { T, title: T('vif', { name: outcome }), named: (term) => withNames(term, columns) }),
    ...(result.subgroups ? [subgroupTable(record, { T, t, level, ratio: T(ratio), notes: result.subgroups.rows.some((row) => !Number.isFinite(row.ratio)) ? [T('subgroupNoRatio')] : [] })] : []),
  ];
}
