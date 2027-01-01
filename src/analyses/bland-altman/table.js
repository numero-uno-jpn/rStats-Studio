import { warningTexts } from '../../services/engine-warnings.js';

/** The mean difference and the limits of agreement. */
function limitsTable({ values }, { T, t, format }) {
  const level = Number((100 * values.confLevel).toFixed(4));
  const unit = Math.min(...[values.meanDiffConfInt, values.lowerLimitConfInt, values.upperLimitConfInt].map(([lower, upper]) => (upper - lower) / 4).filter((width) => width > 0));
  const row = (name, estimate, limits) => ({ name, estimate, limits, ...(Number.isFinite(unit) ? { unit } : {}) });
  const { nInput = values.n, nUsed = values.n } = values.dataUsage ?? {};
  return {
    id: 'agreementLimits', title: t('blandAltmanLimits'),
    columns: [{ key: 'name', label: '', type: 'text' }, { key: 'estimate', label: T('estimate'), type: 'estimate' }, { key: 'limits', label: T('ci', { level }), type: 'interval' }],
    rows: [row(t('blandAltmanMeanDifference'), values.meanDiff, values.meanDiffConfInt), row(t('blandAltmanLower'), values.lowerLimit, values.lowerLimitConfInt), row(t('blandAltmanUpper'), values.upperLimit, values.upperLimitConfInt)],
    notes: [`n = ${values.n}`, nInput > nUsed ? T('rowsLeftOut', { n: nInput - nUsed }) : '', ...warningTexts(values.warnings, format.locale).map((text) => `⚠ ${text}`)],
  };
}

/** The limits, the tests of bias and the limits without a normal distribution. */
export function blandAltmanTables({ result }, texts) {
  const { T, t, format } = texts;
  const { bias, values } = result;
  if (!bias) return [limitsTable(result, texts)];
  const { fixed, n, normal, percentiles, ranks, slope, unit } = bias;
  const cell = (value, type) => format.cell(value, type);
  const line = (name, statistic, { p }) => ({ name, statistic, p });
  const level = Number((100 * values.confLevel).toFixed(4));
  return [
    limitsTable(result, texts),
    {
      id: 'agreementBias', title: T('agreementBias'),
      columns: [{ key: 'name', label: '', type: 'text' }, { key: 'statistic', label: T('signedStatistic'), type: 'text' }, { key: 'p', label: t('p'), type: 'p' }],
      rows: [
        line(T('biasFixed'), `t = ${cell(fixed.statistic, 'statistic')} (${T('df')} = ${cell(fixed.df, 'df')})`, fixed),
        ...(ranks ? [line(T('biasRanks'), `V = ${format.number(ranks.statistic, Number.isInteger(ranks.statistic) ? 0 : 1)}`, ranks)] : []),
        ...(slope ? [line(T('biasSlope'), `t = ${cell(slope.statistic, 'statistic')} (${T('df')} = ${cell(slope.df, 'df')})`, slope)] : []),
        ...(normal ? [line(T('biasNormal'), `W = ${format.number(normal.statistic, 3)}`, normal)] : []),
      ],
      notes: [
        slope ? T('biasSlopeIs', { slope: format.number(slope.estimate, 3), limits: slope.interval ? ` (${T('ci', { level })}: ${slope.interval.map((value) => format.number(value, 3)).join(' – ')})` : '' }) : '',
        T('biasNote'),
      ],
    },
    {
      id: 'agreementPercentiles', title: T('agreementPercentiles'),
      columns: [{ key: 'name', label: '', type: 'text' }, { key: 'estimate', label: T('estimate'), type: 'estimate' }],
      rows: [
        { name: T('percentileLower'), estimate: percentiles.lower, unit }, { name: t('median'), estimate: percentiles.median, unit }, { name: T('percentileUpper'), estimate: percentiles.upper, unit },
      ],
      notes: [T('percentileNote'), n < 40 ? `⚠ ${T('percentileFew', { n })}` : ''],
    },
  ];
}
