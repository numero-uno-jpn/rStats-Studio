import { createTranslator } from '../../i18n/messages.js';

export function formatPublicationBiasSummary(test, trimfill, localeCode, exponentiate, method) {
  const t = createTranslator(localeCode);
  const nf = new Intl.NumberFormat(localeCode, { maximumFractionDigits: 4 });
  const fmt = (value) => Number.isFinite(value) ? nf.format(exponentiate ? Math.exp(value) : value) : '—';
  const raw = (value) => Number.isFinite(value) ? nf.format(value) : '—';
  const p = (value) => Number.isFinite(value) ? (value < 0.001 ? '<0.001' : nf.format(value)) : '—';
  const methodLabel = t(method === 'Begg' ? 'metaBiasBegg' : method === 'Thompson' ? 'metaBiasThompson' : 'metaBiasEgger');
  const lines = [t('publication-bias'), methodLabel, t('metaBiasStatistic') + ': ' + raw(test.statistic) + '  |  ' + t('degreesFreedom') + ': ' + (test.df === null ? '—' : test.df) + '  |  p = ' + p(test.pValue),
    t('metaBiasEstimateAndSe') + ': ' + raw(test.estimate[0]) + '  |  ' + raw(test.estimate[1])];
  if (trimfill) lines.push('', t('metaTrimfill'), t('metaTrimfillAdded') + ': ' + trimfill.k0 + '  |  ' + t('metaTrimfillSide') + ': ' + t(trimfill.side === 'left' ? 'metaTrimfillLeft' : 'metaTrimfillRight') + '  |  ' + t('studies') + ': ' + trimfill.meta.k,
    t('metaCommon') + ': ' + fmt(trimfill.meta['TE.common']) + ' (' + fmt(trimfill.meta['lower.common']) + ', ' + fmt(trimfill.meta['upper.common']) + ')',
    t('metaRandom') + ': ' + fmt(trimfill.meta['TE.random']) + ' (' + fmt(trimfill.meta['lower.random']) + ', ' + fmt(trimfill.meta['upper.random']) + ')');
  if (test.warnings?.length || trimfill?.warnings?.length) lines.push('', ...new Set([...(test.warnings || []), ...(trimfill?.warnings || [])]));
  return lines.join('\n');
}

/** Formatted output for one locale (see analyses/registry.js). */
export function format(result, code, { api }) {
  return result.kind === 'publication-bias'
    ? formatPublicationBiasSummary(result.values, result.trimfill, code, result.exponentiate, result.method)
    : api.formatResult(result.values, code);
}
