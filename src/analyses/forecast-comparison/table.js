// The accuracy of each method at each step ahead, and the forecasts of the methods. The values are those of rStats.js.
import { optionText } from '../../i18n/options/index.js';

const MOST_ROWS = 200;

/** The name of a method, as in the form. */
export const methodName = (id, locale) => optionText(locale)(`choice.forecastMethod.${id}`) ?? id;
/** The model a method chose, such as ETS(A,N,N); '' for the others, whose name says all. */
export const modelName = ({ name }) => (/[A-Z]\([A-Z\d]/.test(name ?? '') ? name : '');

export function forecastComparisonTables({ result, tableLocale }, { T, t }) {
  const { methods, reference, level } = result;
  const named = ({ id }) => methodName(id, tableLocale);
  const base = methods.find(({ id }) => id === reference);
  const tested = methods.some(({ accuracyByHorizon }) => accuracyByHorizon.some(({ dm }) => dm));
  const forecasts = methods.flatMap((method) => (method.forecast?.mean ?? []).map((value, i) => ({ name: named(method), step: i + 1, value, limits: method.intervalsAvailable ? [[method.forecast.lower[i]].flat()[0], [method.forecast.upper[i]].flat()[0]] : '' })));
  const largest = Math.max(...forecasts.map(({ value }) => Math.abs(value)).filter(Number.isFinite), 0);
  return [
    {
      id: 'accuracy', title: T('accuracyByHorizon'),
      columns: [
        { key: 'name', label: T('method'), type: 'text' }, { key: 'horizon', label: T('horizon'), type: 'integer' }, { key: 'n', label: 'n', type: 'integer' },
        ...['RMSE', 'MAE', 'MASE', 'MAPE'].map((key) => ({ key, label: key === 'MAPE' ? 'MAPE (%)' : key, type: 'measure' })), ...(tested ? [{ key: 'dm', label: 'DM', type: 'statistic' }, { key: 'p', label: t('p'), type: 'p' }] : []),
      ],
      rows: methods.flatMap((method) => method.accuracyByHorizon.map((row) => ({ name: named(method), horizon: row.horizon, n: row.n, RMSE: row.RMSE, MAE: row.MAE, MASE: row.MASE, MAPE: row.MAPE, dm: row.dm?.statistic ?? '', p: row.dm?.pValue ?? '' }))),
      notes: [tested && base ? T('againstReference', { name: named(base) }) : '', ...methods.filter(({ error }) => error).map((method) => `⚠ ${named(method)}: ${method.error}`)],
    },
    ...(forecasts.length ? [{
      id: 'forecasts', title: T('forecastsOf'),
      columns: [{ key: 'name', label: T('method'), type: 'text' }, { key: 'step', label: T('horizon'), type: 'integer' }, { key: 'value', label: T('value'), type: 'estimate' }, ...(forecasts.some(({ limits }) => limits) ? [{ key: 'limits', label: T('ci', { level }), type: 'interval' }] : [])],
      rows: forecasts.slice(0, MOST_ROWS).map((row) => ({ ...row, unit: largest / 10 || undefined })),
      notes: [forecasts.length > MOST_ROWS ? T('moreRows', { shown: MOST_ROWS, n: forecasts.length }) : ''],
    }] : []),
  ];
}
