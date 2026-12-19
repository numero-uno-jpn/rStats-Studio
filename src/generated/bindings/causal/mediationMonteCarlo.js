// rStats.js mediationMonteCarlo (rstats-ui metadata: causal-1.json).
export default {
  fn: 'mediationMonteCarlo',
  area: 'causal',
  category: 'causal',
  title: { en: "Monte Carlo mediation analysis from two regression fits", ja: "2つの回帰モデルによる Monte Carlo 媒介分析" },
  terms: { en: ["mediation", "Monte Carlo", "indirect effect", "product of coefficients", "Sobel standard error"], ja: ["媒介分析", "Monte Carlo", "間接効果", "係数積", "Sobel標準誤差"] },
  overloads: [{ id: 'sig-01', models: { modelM: ['lm', 'glm'], modelY: ['lm', 'glm'] }, example: { data: { dataset: 'mediation-regression-demo' }, models: { modelM: 'glm', modelY: 'lm' }, values: { 'options.treat': 'bill_length_mm', 'options.mediator': 'flipper_length_mm', 'options.nmc': 10000, 'options.confLevel': 0.95 } } }],
};
