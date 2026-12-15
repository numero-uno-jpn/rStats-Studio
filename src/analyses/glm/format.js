import { createTranslator } from '../../i18n/messages.js';

export function formatGlmSummary(fit, summary, localeCode) {
  const t = createTranslator(localeCode);
  const nf = new Intl.NumberFormat(localeCode, { maximumFractionDigits: 4 });
  const fmt = (value) => Number.isFinite(value) ? nf.format(value) : '—';
  const p = (value) => Number.isFinite(value) ? (value < 0.001 ? '<0.001' : nf.format(value)) : '—';
  const pivots = fit.qr?.pivot?.slice(0, summary.estimate.length) || summary.estimate.map((_, i) => i);
  const header = [t('term'), t('estimate'), t('stdError'), summary.statisticName, t('p')].join('  |  ');
  const rows = summary.estimate.map((estimate, i) => [fit.coefNames?.[pivots[i]] || 'β' + (i + 1), fmt(estimate), fmt(summary.stdError[i]), fmt(summary.statistic[i]), p(summary.pValue[i])].join('  |  '));
  return [t('glm'), fit.family + ' / ' + fit.link, t('records') + ': ' + fit.fittedValues.length + '  |  ' + t('deviance') + ': ' + fmt(fit.deviance) + '  |  ' + t('aic') + ': ' + fmt(fit.aic), header, ...rows, t('iterations') + ': ' + fit.iter + '  |  ' + t('converged') + ': ' + (fit.converged ? t('yes') : t('no')), ...(fit.warnings?.length || summary.warnings?.length ? ['', ...(fit.warnings || []), ...(summary.warnings || [])] : [])].join('\n');
}

/** Formatted output for one locale (see analyses/registry.js). */
export function format(result, code, { api }) {
  return result.kind === 'glm'
    ? formatGlmSummary(result.fit, result.values, code)
    : api.formatResult(result.values, code);
}
