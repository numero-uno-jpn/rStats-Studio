import { createTranslator } from '../../i18n/messages.js';

export function formatSurvivalSummary(fit, localeCode, confLevel = 0.95) {
  const t = createTranslator(localeCode);
  const nf = new Intl.NumberFormat(localeCode, { maximumFractionDigits: 2 });
  const fmt = (value) => Number.isFinite(value) ? nf.format(value) : '—';
  const levelLabel = nf.format(confLevel * 100) + '%';
  const hasRmean = Array.isArray(fit.rmean) && fit.rmean.some(Number.isFinite);
  const header = [t('stratum'), t('records'), t('events'), t('median'), t('medianLower') + ' (' + levelLabel + ')', t('medianUpper') + ' (' + levelLabel + ')', ...(hasRmean ? [t('restrictedMean')] : [])].join('  |  ');
  const rows = (fit.medianRows || []).map((name, i) => [name, fit.records?.[i] ?? '—', fit.events?.[i] ?? '—', fmt(fit.median?.[i]?.[0]), fmt(fit.median?.[i]?.[1]), fmt(fit.median?.[i]?.[2]), ...(hasRmean ? [fmt(fit.rmean?.[i])] : [])].join('  |  '));
  return [t('survivalSummary'), header, ...rows, ...(fit.warnings?.length ? ['', ...fit.warnings] : [])].join('\n');
}

export function formatSurvivalComparison(comparison, rho, localeCode) {
  const t = createTranslator(localeCode);
  const nf = new Intl.NumberFormat(localeCode, { maximumFractionDigits: 3 });
  const fmt = (value) => Number.isFinite(value) ? nf.format(value) : '—';
  const fmtP = (value) => !Number.isFinite(value) ? '—' : value < 0.001 ? '<0.001' : nf.format(value);
  const methodKey = rho === 0 ? 'survivalLogRank' : rho === 1 ? 'survivalPetoPeto' : 'survivalGRho';
  const header = [t('group'), t('records'), t('observedEvents'), t('expectedEvents')].join('  |  ');
  const rows = comparison.groups.map((group, index) => [group, comparison.n[index], fmt(comparison.obs[index]), fmt(comparison.exp[index])].join('  |  '));
  const test = [t('chiSquare') + ': ' + fmt(comparison.chisq), t('df') + ': ' + fmt(comparison.df), t('p') + ': ' + fmtP(comparison.pValue)].join('  |  ');
  return [t('survivalComparison'), t(methodKey) + ' (ρ = ' + fmt(rho) + ')', header, ...rows, test, ...(comparison.warnings?.length ? ['', ...comparison.warnings] : [])].join('\n');
}

/** Formatted output for one locale (see analyses/registry.js). */
export function format(result, code, { api }) {
  return result.kind === 'survival'
    ? [formatSurvivalSummary(result.values, code, result.confLevel), result.comparison ? formatSurvivalComparison(result.comparison, result.rho, code) : null].filter(Boolean).join('\n\n')
    : api.formatResult(result.values, code);
}
