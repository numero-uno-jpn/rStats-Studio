// rStats.js acf2Ar (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'acf2Ar',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Autoregressive coefficients from an autocorrelation sequence", ja: "自己相関列からの自己回帰係数" },
  terms: { en: ["Yule Walker", "autocorrelation sequence", "AR coefficients", "partial autocorrelation", "time series"], ja: ["Yule–Walker", "自己相関列", "AR係数", "偏自己相関", "時系列"] },
  overloads: [{ id: 'sig-01', columns: { acf: 'values' }, example: { data: { dataset: 'ar1-acf-sequence' }, columns: { acf: 'acf' } } }],
};
