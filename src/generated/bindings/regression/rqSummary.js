// rStats.js rqSummary (rstats-ui metadata: regression-1.json).
export default {
  fn: 'rqSummary',
  area: 'regression',
  category: 'models',
  title: { en: "Summary of a quantile regression model", ja: "分位点回帰モデルの要約" },
  terms: { en: ["quantile regression", "model summary", "Hall Sheather", "standard errors", "rank test"], ja: ["分位点回帰", "モデル要約", "Hall–Sheather", "標準誤差", "順位検定"] },
  overloads: [{ id: 'sig-01', hidden: ['options.bsmethod'], models: { fit: ['rq'] }, example: { data: { dataset: 'numerical-stress' }, models: { fit: 'rq' }, values: { 'options.se': 'rank' } } }],
};
