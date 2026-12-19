// rStats.js simulateGlmer (rstats-ui metadata: mixed-1.json).
export default {
  fn: 'simulateGlmer',
  area: 'mixed',
  category: 'models',
  title: { en: "Simulate responses from a generalized linear mixed model", ja: "一般化線形混合モデルからの応答シミュレーション" },
  terms: { en: ["GLMM", "simulation", "random effects", "new responses", "lme4"], ja: ["GLMM", "シミュレーション", "ランダム効果", "新しい応答", "lme4"] },
  overloads: [{ id: 'sig-01', models: { fit: ['glmer'] }, example: { data: { dataset: 'longitudinal-mixed' }, models: { fit: 'glmer' }, values: { 'options.nsim': 20, 'options.seed': 20261219, 'options.useU': true } } }],
};
