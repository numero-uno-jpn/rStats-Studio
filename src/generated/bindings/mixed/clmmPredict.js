// rStats.js clmmPredict (rstats-ui metadata: mixed-1.json).
export default {
  fn: 'clmmPredict',
  area: 'mixed',
  category: 'models',
  title: { en: "Predictions from a cumulative link mixed model", ja: "累積リンク混合モデルの予測" },
  terms: { en: ["ordinal mixed model", "predicted probabilities", "random effects", "population prediction", "new data"], ja: ["順序混合モデル", "予測確率", "ランダム効果", "母集団予測", "新しいデータ"] },
  overloads: [{ id: 'sig-01', models: { fit: ['clmm'] }, example: { data: { dataset: 'ordinal-longitudinal' }, models: { fit: 'clmm' } } }],
};
