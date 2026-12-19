// rStats.js specTaper (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'specTaper',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Split-cosine-bell spectral taper", ja: "分割コサインベル・スペクトル・テーパー" },
  terms: { en: ["spectral taper", "cosine bell", "data tapering", "periodogram", "leakage"], ja: ["スペクトルテーパー", "コサインベル", "データテーパー", "ピリオドグラム", "漏れ"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { dataset: 'monthly-white-noise-residuals' }, columns: { x: 'residual' }, values: { p: 0.1 } } }],
};
