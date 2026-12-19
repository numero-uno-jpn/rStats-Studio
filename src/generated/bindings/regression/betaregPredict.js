// rStats.js betaregPredict (rstats-ui metadata: regression-1.json).
export default {
  fn: 'betaregPredict', area: 'regression', category: 'models',
  title: { en: "Predictions from a beta regression model", ja: "ベータ回帰モデルの予測" },
  terms: { en: ["beta regression", "predictions", "precision", "beta distribution", "new data"], ja: ["ベータ回帰", "予測", "精度", "ベータ分布", "新しいデータ"] },
  overloads: [{ id: 'sig-01', models: { fit: ['betareg'] }, example: { data: { dataset: 'beta-proportions' }, models: { fit: 'betareg' }, values: { 'options.type': 'response' } }}],
};
