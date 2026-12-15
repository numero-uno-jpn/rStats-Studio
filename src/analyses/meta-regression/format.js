import { createTranslator } from '../../i18n/messages.js';

export function formatMetaRegressionSummary(fit, localeCode, exponentiate, moderatorName) {
  const t = createTranslator(localeCode);
  const nf = new Intl.NumberFormat(localeCode, { maximumFractionDigits: 4 });
  const fmt = (value) => Number.isFinite(value) ? nf.format(exponentiate ? Math.exp(value) : value) : '—';
  const fmtP = (value) => Number.isFinite(value) ? (value < 0.001 ? '<0.001' : nf.format(value)) : '—';
  const se = Array.isArray(fit.se) ? fit.se : [fit.se];
  const z = Array.isArray(fit.zval) ? fit.zval : [fit.zval];
  const p = Array.isArray(fit.pval) ? fit.pval : [fit.pval];
  const lower = Array.isArray(fit['ci.lb']) ? fit['ci.lb'] : [fit['ci.lb']];
  const upper = Array.isArray(fit['ci.ub']) ? fit['ci.ub'] : [fit['ci.ub']];
  const rows = fit.beta.rows.map((row, i) => [i === 0 ? t('intercept') : moderatorName, fmt(row[0]), fmt(se[i]), fmt(lower[i]), fmt(upper[i]), fmt(z[i]), fmtP(p[i])].join('  |  '));
  return [t('meta-regression'), t('studies') + ': ' + fit.k + '  |  ' + t('metaRegressionModerator') + ': ' + moderatorName,
    [t('term'), t('estimate'), t('standardError'), t('lowerCI'), t('upperCI'), t('zStatistic'), t('p')].join('  | '),
    ...rows,
    t('metaResidualHeterogeneity') + ': Q = ' + nf.format(fit.QE) + ', p = ' + fmtP(fit.QEp) + '  |  ' + t('metaModeratorTest') + ': QM = ' + nf.format(fit.QM) + ', p = ' + fmtP(fit.QMp),
    t('tauSquared') + ': ' + nf.format(fit.tau2) + '  |  ' + t('iSquared') + ': ' + nf.format(fit.I2) + '%  |  ' + t('metaR2') + ': ' + (Number.isFinite(fit.R2) ? nf.format(fit.R2) + '%' : '—'),
    ...(fit.warnings?.length ? ['', ...fit.warnings] : [])].join('\n');
}

/** Formatted output for one locale (see analyses/registry.js). */
export function format(result, code, { api }) {
  return result.kind === 'meta-regression'
    ? formatMetaRegressionSummary(result.values, code, result.exponentiate, result.moderatorName)
    : api.formatResult(result.values, code);
}
