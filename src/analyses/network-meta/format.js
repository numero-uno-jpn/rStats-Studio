import { createTranslator } from '../../i18n/messages.js';

export function formatNetworkMetaSummary(fit, localeCode, exponentiate) {
  const t = createTranslator(localeCode);
  const nf = new Intl.NumberFormat(localeCode, { maximumFractionDigits: 4 });
  const fmt = (value) => Number.isFinite(value) ? nf.format(exponentiate ? Math.exp(value) : value) : '—';
  const raw = (value) => Number.isFinite(value) ? nf.format(value) : '—';
  return [t('network-meta'), t('studies') + ': ' + fit.k + '  |  ' + t('comparisons') + ': ' + fit.m + '  |  ' + t('treatments') + ': ' + fit.n,
    t('networkReference') + ': ' + (fit.referenceGroup || fit.trts[0]),
    t('metaCommon') + ' / ' + t('metaRandom') + ': ' + t('networkComparisons'),
    t('cochranQ') + ': ' + raw(fit.Q) + '  |  ' + t('iSquared') + ': ' + raw(fit.I2 * 100) + '%  |  ' + t('tauSquared') + ': ' + raw(fit.tau2),
    t('withinDesignQ') + ': ' + raw(fit['Q.heterogeneity']) + '  |  ' + t('betweenDesignQ') + ': ' + raw(fit['Q.inconsistency']),
    ...(fit.warnings?.length ? ['', ...fit.warnings] : [])].join('\n');
}

/** Formatted output for one locale (see analyses/registry.js). */
export function format(result, code, { api }) {
  return result.kind === 'network-meta'
    ? formatNetworkMetaSummary(result.values, code, result.exponentiate)
    : api.formatResult(result.values, code);
}
