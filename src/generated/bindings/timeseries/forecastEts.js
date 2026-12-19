// rStats.js forecastEts (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'forecastEts',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Forecast from an ETS model", ja: "ETS モデルからの予測" },
  terms: { en: ["ETS forecast", "prediction intervals", "exponential smoothing", "simulation paths", "forecast"], ja: ["ETS予測", "予測区間", "指数平滑", "シミュレーション経路", "forecast"] },
  overloads: [{ id: 'sig-01', models: { fit: ['ets'] }, example: { data: { builtin: 'tslm' }, models: { fit: 'ets' }, values: { 'options.h': 12, 'options.level': [80, 95], 'options.npaths': 500, 'options.seed': 20261219, 'options.biasadj': true } } }],
};
