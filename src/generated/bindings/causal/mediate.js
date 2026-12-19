// rStats.js mediate (rstats-ui metadata: causal-1.json).
export default {
  fn: 'mediate',
  area: 'causal',
  category: 'causal',
  title: { en: "Causal mediation analysis", ja: "因果媒介分析" },
  terms: { en: ["causal mediation", "ACME", "ADE", "indirect effect", "direct effect", "quasi Bayesian simulation"], ja: ["因果媒介", "ACME", "ADE", "間接効果", "直接効果", "準ベイズ・シミュレーション"] },
  overloads: [{ id: 'sig-01', models: { modelM: ['lm', 'glm'], modelY: ['lm', 'glm'] }, columns: { 'options.treat': 'name', 'options.mediator': 'name' }, hidden: ['options.covariates'], example: { data: { dataset: 'mediation-regression-demo' }, models: { modelM: 'glm', modelY: 'lm' }, columns: { 'options.treat': 'bill_length_mm', 'options.mediator': 'flipper_length_mm' }, values: { 'options.treatValue': 50, 'options.controlValue': 40, 'options.sims': 1000, 'options.confLevel': 0.95 } } }],
};
