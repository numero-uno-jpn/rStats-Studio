// rStats.js modelMatrix (rstats-ui metadata: tests-3.json).
export default {
  fn: 'modelMatrix', area: 'tests', category: 'models',
  title: { en: "Model matrix of a formula", ja: "式のモデル行列" },
  terms: { en: ["model matrix", "design matrix", "formula", "contrasts", "predictors"], ja: ["モデル行列", "計画行列", "式", "対比", "説明変数"] },
  overloads: [{ id: 'sig-01', formula: { path: 'formula', template: '~ {predictors}', slots: { predictors: { role: 'predictor', multiple: true, label: { en: 'Predictors', ja: '説明変数' } } } }, hidden: ['options.contrasts'], example: { data: { sample: 'palmer-penguins' }, slots: { predictors: ['bill_length_mm', 'species'] } } }],
};
