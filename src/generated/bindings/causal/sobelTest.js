// rStats.js sobelTest (rstats-ui metadata: causal-1.json).
export default {
  fn: 'sobelTest',
  area: 'causal',
  category: 'causal',
  title: { en: "Sobel test of an indirect mediation effect", ja: "媒介間接効果の Sobel 検定" },
  terms: { en: ["Sobel test", "mediation", "indirect effect", "product of coefficients", "normal approximation"], ja: ["Sobel検定", "媒介分析", "間接効果", "係数積", "正規近似"] },
  overloads: [{ id: 'sig-01', columns: { 'options.treat': 'name', 'options.mediator': 'name' }, models: { modelM: ['lm', 'glm'], modelY: ['lm', 'glm'] }, example: { data: { dataset: 'mediation-regression-demo' }, models: { modelM: 'glm', modelY: 'lm' }, columns: { 'options.treat': 'bill_length_mm', 'options.mediator': 'flipper_length_mm' } } }],
};
