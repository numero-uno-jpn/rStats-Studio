// rStats.js clmScaleTest (rstats-ui metadata: regression-1.json).
export default {
  fn: 'clmScaleTest', area: 'regression', category: 'models',
  title: { en: "Test of scale effects in a cumulative link model", ja: "累積リンクモデルの尺度効果検定" },
  terms: { en: ["ordinal regression", "scale effects", "likelihood ratio test", "heterogeneous scale", "ordinal model"], ja: ["順序ロジスティック回帰", "尺度効果", "尤度比検定", "異質尺度", "順序モデル"] },
  overloads: [{ id: 'sig-01', models: { fit: ['clm'] }, example: { data: { dataset: 'ordinal-longitudinal' }, models: { fit: 'clm' } }}],
};
