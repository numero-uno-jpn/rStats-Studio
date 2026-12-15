import { createTranslator } from '../../i18n/messages.js';

export function formatEtsSummary(fit, forecast, localeCode, orderName) {
  const t = createTranslator(localeCode);
  const fmt = (value) => Number.isFinite(value) ? new Intl.NumberFormat(localeCode, { maximumFractionDigits: 4 }).format(value) : '—';
  return [t('ets'), t('etsModel') + ': ' + fit.method,
    t('etsObservations') + ': ' + fit.x.filter(Number.isFinite).length + ' / ' + fit.x.length,
    t('etsFrequency') + ': ' + fit.spec.m + '  |  ' + t('etsOrderVariable') + ': ' + (orderName || t('arimaWorksheetOrder')),
    'AICc: ' + fmt(fit.aicc) + '  |  AIC: ' + fmt(fit.aic) + '  |  BIC: ' + fmt(fit.bic),
    t('etsForecastHorizon') + ': ' + forecast.mean.length + '  |  ' + t('arimaForecastLevel') + ': ' + forecast.level.join(', ') + '%',
    ...(fit.warnings?.length || forecast.warnings?.length ? ['', ...new Set([...(fit.warnings || []), ...(forecast.warnings || [])])] : [])].join('\n');
}
