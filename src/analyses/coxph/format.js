import { createTranslator } from '../../i18n/messages.js';

export function formatCoxphSummary(fit, localeCode, confLevel = 0.95) {
  const t = createTranslator(localeCode);
  const nf = new Intl.NumberFormat(localeCode, { maximumFractionDigits: 3 });
  const fmt = (value) => Number.isFinite(value) ? nf.format(value) : '—';
  const levelLabel = nf.format(confLevel * 100) + '%';
  const header = [t('variable'), t('coefficient'), t('hazardRatio'), t('coxLowerCI') + ' (' + levelLabel + ')', t('coxUpperCI') + ' (' + levelLabel + ')', t('p')].join('  |  ');
  const rows = (fit.coefNames || []).map((name, i) => [name, fmt(fit.coefficients[i]), fmt(Math.exp(fit.coefficients[i])), fmt(fit.lower[i]), fmt(fit.upper[i]), fmt(fit.pValue[i])].join('  |  '));
  return [t('coxSummary'), t('records') + ': ' + fit.n + '  |  ' + t('events') + ': ' + fit.nevent, header, ...rows, ...(fit.warnings?.length ? ['', ...fit.warnings] : [])].join('\n');
}

export function formatCoxAdjustedSurvivalSummary(curve, profileLabels, localeCode, confLevel = 0.95) {
  const t = createTranslator(localeCode);
  const nf = new Intl.NumberFormat(localeCode, { maximumFractionDigits: 3 });
  const fmt = (value) => Number.isFinite(value) ? nf.format(value) : '—';
  const levelLabel = nf.format(confLevel * 100) + '%';
  const header = [t('coxProfileName'), t('median'), t('medianLower') + ' (' + levelLabel + ')', t('medianUpper') + ' (' + levelLabel + ')'].join('  |  ');
  const rows = profileLabels.map((label, index) => {
    const median = curve.median?.[index] || [];
    return [label, fmt(median[0]), fmt(median[1]), fmt(median[2])].join('  |  ');
  });
  return [t('coxAdjustedSurvivalSummary'), header, ...rows].join('\n');
}

/** Formatted output for one locale (see analyses/registry.js). */
export function format(result, code, { api }) {
  return result.kind === 'coxph'
    ? [formatCoxphSummary(result.values, code, result.confLevel), result.adjustedSurvival ? formatCoxAdjustedSurvivalSummary(result.adjustedSurvival.values, result.adjustedSurvival.profileLabels, code, result.adjustedSurvival.confLevel) : null].filter(Boolean).join('\n\n')
    : api.formatResult(result.values, code);
}
