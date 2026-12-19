// rStats.js clmPredict (rstats-ui metadata: regression-1.json).
export default {
  fn: 'clmPredict', area: 'regression', category: 'models',
  title: { en: "Predictions from a cumulative link model", ja: "累積リンクモデルの予測" },
  terms: { en: ["ordinal regression", "predicted probabilities", "category probabilities", "class prediction", "new data"], ja: ["順序ロジスティック回帰", "予測確率", "カテゴリ確率", "クラス予測", "新しいデータ"] },
  overloads: [{ id: 'sig-01', models: { fit: ['clm'] }, example: { data: { dataset: 'ordinal-longitudinal' }, models: { fit: 'clm' }, values: { 'options.type': 'prob', 'options.seFit': true } }}],
};
