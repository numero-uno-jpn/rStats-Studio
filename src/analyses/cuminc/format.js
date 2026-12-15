import { createTranslator } from '../../i18n/messages.js';
import { formatPValue } from '../../services/statistical-format.js';

export function formatCumincSummary(curveSummaries, tests, timepoints, localeCode) {
  const t = createTranslator(localeCode);
  const nf = new Intl.NumberFormat(localeCode, { maximumFractionDigits: 4 });
  const fmt = (value) => Number.isFinite(value) ? nf.format(value) : '—';
  const curveText = [
    t('cumincCurves'),
    [t('cumincGroup'), t('cumincCause'), t('lastObservedTime'), t('cumulativeIncidence'), t('standardError')].join('  |  '),
    ...curveSummaries.map((row) => [row.stratum, row.cause, fmt(row.x), fmt(row.y), fmt(row.se)].join('  |  ')),
  ].join('\n');
  const grayText = tests?.length ? [
    t('grayTests'),
    [t('cumincCause'), t('chiSquare'), t('degreesFreedom'), t('pValue')].join('  |  '),
    ...tests.map((test) => [test.cause, fmt(test.stat), test.df, formatPValue(test.pValue, localeCode)].join('  |  ')),
  ].join('\n') : null;
  const timepointText = timepoints ? [
    t('cumincTimepoints'),
    [t('curve'), ...timepoints.times.map(fmt)].join('  |  '),
    ...timepoints.curveNames.map((name, index) => [name, ...(timepoints.est[index] || []).map(fmt)].join('  |  ')),
  ].join('\n') : null;
  const varianceText = timepoints ? [
    t('cumincVariance'),
    [t('curve'), ...timepoints.times.map(fmt)].join('  |  '),
    ...timepoints.curveNames.map((name, index) => [name, ...(timepoints.var[index] || []).map(fmt)].join('  |  ')),
  ].join('\n') : null;
  return [curveText, grayText, timepointText, varianceText].filter(Boolean).join('\n\n');
}

/** Formatted output for one locale (see analyses/registry.js). */
export function format(result, code, { api }) {
  return result.kind === 'cuminc'
    ? formatCumincSummary(result.curveSummaries, result.tests, result.timepoints, code)
    : api.formatResult(result.values, code);
}
