// rStats.js geePredict (rstats-ui metadata: regression-1.json).
export default {
  fn: 'geePredict',
  area: 'regression',
  category: 'models',
  title: { en: "Predictions from a GEE model", ja: "GEE モデルの予測" },
  terms: { en: ["GEE", "marginal predictions", "link scale", "response scale", "new data"], ja: ["GEE", "周辺予測", "リンク尺度", "応答尺度", "新しいデータ"] },
  overloads: [{ id: 'sig-01', models: { fit: ['geeglm'] }, example: { data: { dataset: 'longitudinal-mixed' }, models: { fit: 'geeglm' } } }],
};
