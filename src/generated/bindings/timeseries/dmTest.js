// rStats.js dmTest (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'dmTest',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Diebold–Mariano test of forecast accuracy", ja: "予測精度の Diebold–Mariano 検定" },
  terms: { en: ["Diebold Mariano", "forecast comparison", "predictive accuracy", "Harvey Leybourne Newbold", "loss differential"], ja: ["Diebold–Mariano", "予測比較", "予測精度", "Harvey–Leybourne–Newbold", "損失差"] },
  overloads: [{ id: 'sig-01', columns: { e1: 'values', e2: 'values' }, example: { data: { dataset: 'forecast-error-pairs' }, columns: { e1: 'error_method_a', e2: 'error_method_b' }, values: { 'options.alternative': 'less', 'options.h': 1, 'options.power': 2 } } }],
};
