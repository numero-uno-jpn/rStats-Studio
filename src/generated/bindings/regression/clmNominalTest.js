// rStats.js clmNominalTest (rstats-ui metadata: regression-1.json).
export default {
  fn: 'clmNominalTest', area: 'regression', category: 'models',
  title: { en: "Test of the proportional odds assumption", ja: "比例オッズ仮定の検定" },
  terms: { en: ["ordinal regression", "proportional odds", "nominal effects", "likelihood ratio test", "partial proportional odds"], ja: ["順序ロジスティック回帰", "比例オッズ", "名義効果", "尤度比検定", "部分比例オッズ"] },
  overloads: [{ id: 'sig-01', models: { fit: ['clm'] }, example: { data: { dataset: 'ordinal-longitudinal' }, models: { fit: 'clm' } }}],
};
