// rStats.js poTest (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'poTest',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Phillips–Ouliaris cointegration test", ja: "Phillips–Ouliaris 共和分検定" },
  terms: { en: ["Phillips Ouliaris", "cointegration", "unit root", "multivariate time series", "residual test"], ja: ["Phillips–Ouliaris", "共和分", "単位根", "多変量時系列", "残差検定"] },
  overloads: [{ id: 'sig-01', columns: { x: 'matrix' }, columnKinds: { x: { kind: 'series', min: 2, max: 6, order: 'response', missing: 'stop' } }, example: { data: { builtin: 'arima-xreg' }, columns: { x: ['Value', 'Price'] }, values: { 'options.demean': true, 'options.lshort': true } } }],
};
