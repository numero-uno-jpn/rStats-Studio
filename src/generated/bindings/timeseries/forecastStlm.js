// rStats.js forecastStlm (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'forecastStlm',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Forecast from an STL-based model", ja: "STL ベースモデルからの予測" },
  terms: { en: ["STL forecast", "seasonal decomposition", "seasonally adjusted series", "prediction intervals", "forecast"], ja: ["STL予測", "季節分解", "季節調整系列", "予測区間", "forecast"] },
  overloads: [{ id: 'sig-01', models: { fit: ['stlm'] }, example: { data: { builtin: 'tslm' }, models: { fit: 'stlm' }, values: { 'options.h': 12, 'options.level': [80, 95] } } }],
};
