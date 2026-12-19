// rStats.js multinomSummary (rstats-ui metadata: regression-1.json).
export default {
  fn: 'multinomSummary',
  area: 'regression',
  category: 'models',
  title: { en: "Summary of a multinomial model", ja: "多項モデルの要約" },
  terms: { en: ["multinomial regression", "model summary", "odds ratios", "Wald tests", "pseudo R squared"], ja: ["多項回帰", "モデル要約", "オッズ比", "Wald検定", "擬似R二乗"] },
  overloads: [{ id: 'sig-01', models: { fit: ['multinom'] }, example: { data: { sample: 'iris' }, models: { fit: 'multinom' } } }],
};
