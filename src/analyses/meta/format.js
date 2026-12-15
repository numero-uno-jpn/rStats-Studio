import { createTranslator } from '../../i18n/messages.js';

export function formatMetaSummary(fit, localeCode, exponentiate) {
  const t = createTranslator(localeCode);
  const nf = new Intl.NumberFormat(localeCode, { maximumFractionDigits: 4 });
  const fmt = (value) => Number.isFinite(value) ? nf.format(exponentiate ? Math.exp(value) : value) : '—';
  const p = (value) => Number.isFinite(value) ? (value < 0.001 ? '<0.001' : nf.format(value)) : '—';
  const header = [t('model'), t('estimate'), t('lowerCI'), t('upperCI'), t('p')].join('  |  ');
  const rows = [
    [t('metaCommon'), fmt(fit['TE.common']), fmt(fit['lower.common']), fmt(fit['upper.common']), p(fit['pval.common'])].join('  |  '),
    [t('metaRandom'), fmt(fit['TE.random']), fmt(fit['lower.random']), fmt(fit['upper.random']), p(fit['pval.random'])].join('  |  '),
  ];
  return [t('meta'), t('studies') + ': ' + fit.k + '  |  ' + t('tauMethod') + ': ' + fit.methodTau + '  |  ' + t('metaTauCiMethod') + ': ' + fit.methodTauCi + '  |  ' + t('randomCiMethod') + ': ' + fit.methodRandomCi, header, ...rows, t('cochranQ') + ': ' + fmt(fit.Q) + '  |  ' + t('heterogeneityP') + ': ' + p(fit['pval.Q']) + '  |  ' + t('iSquared') + ': ' + fmt(fit.I2 * 100) + '%  |  ' + t('tauSquared') + ': ' + fmt(fit.tau2) + ' [' + fmt(fit['lower.tau2']) + ', ' + fmt(fit['upper.tau2']) + ']', ...(fit.warnings?.length ? ['', ...fit.warnings] : [])].join('\n');
}

/** Formatted output for one locale (see analyses/registry.js). */
export function format(result, code, { api }) {
  return result.kind === 'meta'
    ? formatMetaSummary(result.values, code, result.exponentiate)
    : api.formatResult(result.values, code);
}
