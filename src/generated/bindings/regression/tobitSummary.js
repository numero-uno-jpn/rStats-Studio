// rStats.js tobitSummary (rstats-ui metadata: regression-1.json).
export default {
  fn: 'tobitSummary',
  area: 'regression',
  category: 'models',
  title: { en: "Summary of a Tobit model", ja: "Tobit モデルの要約" },
  terms: { en: ["Tobit regression", "model summary", "coefficient table", "scale parameter", "Wald test"], ja: ["Tobit回帰", "モデル要約", "係数表", "尺度パラメータ", "Wald検定"] },
  overloads: [{ id: 'sig-01', models: { fit: ['tobit'] }, example: { data: { dataset: 'tobit-left-censored' }, models: { fit: 'tobit' } } }],
};
