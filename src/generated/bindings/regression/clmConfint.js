// rStats.js clmConfint (rstats-ui metadata: regression-1.json).
export default {
  fn: 'clmConfint', area: 'regression', category: 'models',
  title: { en: "Confidence intervals for a cumulative link model", ja: "累積リンクモデルの信頼区間" },
  terms: { en: ["ordinal regression", "confidence intervals", "profile likelihood", "Wald intervals", "thresholds"], ja: ["順序ロジスティック回帰", "信頼区間", "プロファイル尤度", "Wald区間", "閾値"] },
  overloads: [{ id: 'sig-01', models: { fit: ['clm'] }, example: { data: { dataset: 'ordinal-longitudinal' }, models: { fit: 'clm' } }}],
};
