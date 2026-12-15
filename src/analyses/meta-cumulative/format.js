import { createTranslator } from '../../i18n/messages.js';

export function formatMetaCumulativeSummary(overall, cumulative, studyLabels, localeCode, pooled, exponentiate, orderName) {
  const t = createTranslator(localeCode);
  const nf = new Intl.NumberFormat(localeCode, { maximumFractionDigits: 4 });
  const fmt = (value) => Number.isFinite(value) ? nf.format(exponentiate ? Math.exp(value) : value) : '—';
  const raw = (value) => Number.isFinite(value) ? nf.format(value) : '—';
  const key = pooled === 'random' ? 'random' : 'common';
  const rows = studyLabels.map((label, i) => [i + 1, label, fmt(cumulative.TE[i]), raw(cumulative.seTE[i]), fmt(cumulative.lower[i]), fmt(cumulative.upper[i]), raw(cumulative.pval[i]), raw(cumulative.tau2[i]), raw(cumulative.I2[i] * 100)].join('  |  '));
  return [t('meta-cumulative'), t('metaCumulativeOverall') + ': ' + fmt(overall['TE.' + key]) + ' (' + fmt(overall['lower.' + key]) + ', ' + fmt(overall['upper.' + key]) + ')',
    t('metaCumulativePooled') + ': ' + t(pooled === 'random' ? 'metaRandom' : 'metaCommon'),
    t('metaCumulativeOrder') + ': ' + (orderName || t('metaCumulativeWorksheetOrder')),
    [t('metaCumulativeStep'), t('study'), t('estimate'), t('standardError'), t('lowerCI'), t('upperCI'), t('p'), t('tauSquared'), t('iSquared')].join('  | '), ...rows,
    t('metaCumulativeHint')].join('\n');
}

/** Formatted output for one locale (see analyses/registry.js). */
export function format(result, code, { api }) {
  return result.kind === 'meta-cumulative'
    ? formatMetaCumulativeSummary(result.values, result.cumulative, result.studyLabels, code, result.pooled, result.exponentiate, result.orderName)
    : api.formatResult(result.values, code);
}
