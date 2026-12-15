import { createTranslator } from '../../i18n/messages.js';

export function formatArimaSummary(fit, forecast, localeCode, orderName, mode) {
  const t = createTranslator(localeCode);
  const nf = new Intl.NumberFormat(localeCode, { maximumFractionDigits: 4 });
  const fmt = (value) => Number.isFinite(value) ? nf.format(value) : '—';
  const [p, q, P, Q, period, d, D] = fit.arma;
  const seasonal = P + D + Q > 0 ? ' (' + P + ',' + D + ',' + Q + ')[' + period + ']' : '';
  return [t('arima'), t('arimaModel') + ': ARIMA(' + p + ',' + d + ',' + q + ')' + seasonal,
    t('arimaObservations') + ': ' + fit.nobs + '  |  ' + t('arimaFrequency') + ': ' + (fit.arma[4] || 1) + '  |  ' + t('arimaMethod') + ': ' + fit.method,
    t('arimaOrder') + ': ' + orderName,
    t('arimaMode') + ': ' + t(mode === 'auto' ? 'arimaAutomatic' : 'arimaManual') + (fit.trace ? '  |  ' + t('arimaModelsTried') + ': ' + fit.trace.length : ''),
    'AICc: ' + fmt(fit.aicc) + '  |  BIC: ' + fmt(fit.bic) + '  |  logLik: ' + fmt(fit.loglik),
    t('arimaInnovationVariance') + ': ' + fmt(fit.sigma2) + '  |  ' + t('arimaConvergenceCode') + ': ' + fit.code,
    t('arimaForecastHorizon') + ': ' + forecast.mean.length + '  |  ' + t('arimaForecastLevel') + ': ' + forecast.level.join(', ') + '%',
    ...(fit.warnings?.length || forecast.warnings?.length ? ['', ...new Set([...(fit.warnings || []), ...(forecast.warnings || [])])] : [])].join('\n');
}

/** Formatted output for one locale (see analyses/registry.js). */
export function format(result, code, { api }) {
  return result.kind === 'arima'
    ? formatArimaSummary(result.values, result.forecast, code, result.orderName, result.mode)
    : api.formatResult(result.values, code);
}
