// rStats.js jarqueBeraTest (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'jarqueBeraTest',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Jarque–Bera test of normality", ja: "Jarque–Bera 正規性検定" },
  terms: { en: ["Jarque Bera", "normality test", "skewness", "kurtosis", "chi-square"], ja: ["Jarque–Bera", "正規性検定", "歪度", "尖度", "カイ二乗"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { dataset: 'monthly-white-noise-residuals' }, columns: { x: 'residual' } } }],
};
