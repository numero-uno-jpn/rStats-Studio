// rStats.js clmAnova (rstats-ui metadata: regression-1.json).
export default {
  fn: 'clmAnova', area: 'regression', category: 'models',
  title: { en: "Analysis of deviance for cumulative link models", ja: "累積リンクモデルの逸脱度分析" },
  terms: { en: ["ordinal regression", "analysis of deviance", "Wald tests", "likelihood ratio", "nested models"], ja: ["順序ロジスティック回帰", "逸脱度分析", "Wald検定", "尤度比", "入れ子モデル"] },
  overloads: [{ id: 'sig-01', models: { fit: ['clm'] }, example: { data: { dataset: 'ordinal-longitudinal' }, models: { fit: 'clm' }, values: { rest: [{ type: 'II' }] } }}],
};
