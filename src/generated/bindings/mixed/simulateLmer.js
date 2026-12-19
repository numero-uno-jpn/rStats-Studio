// rStats.js simulateLmer (rstats-ui metadata: mixed-1.json).
export default {
  fn: 'simulateLmer',
  area: 'mixed',
  category: 'models',
  title: { en: "Simulate responses from a linear mixed model", ja: "線形混合モデルからの応答シミュレーション" },
  terms: { en: ["LMM", "simulation", "random effects", "new responses", "lme4"], ja: ["LMM", "シミュレーション", "ランダム効果", "新しい応答", "lme4"] },
  overloads: [{ id: 'sig-01', models: { fit: ['lmer'] }, example: { data: { dataset: 'longitudinal-mixed' }, models: { fit: 'lmer' }, values: { 'options.nsim': 20, 'options.seed': 20261219, 'options.useU': true } } }],
};
