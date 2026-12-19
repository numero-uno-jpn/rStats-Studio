// rStats.js manovaSummary (rstats-ui metadata: multivariate-1.json).
export default {
  fn: 'manovaSummary',
  area: 'multivariate',
  category: 'multivariate',
  title: { en: "MANOVA summary", ja: "多変量分散分析の要約" },
  terms: { en: ["MANOVA", "multivariate test statistics", "Wilks lambda", "Pillai trace", "Hotelling Lawley"], ja: ["MANOVA", "多変量検定統計量", "Wilksのラムダ", "Pillaiのトレース", "Hotelling–Lawley"] },
  overloads: [{ id: 'sig-01', models: { fit: ['manova'] }, example: { data: { sample: 'iris' }, models: { fit: 'manova' } } }],
};
