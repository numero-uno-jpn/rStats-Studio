// rStats.js rma (rstats-ui metadata: tests-3.json).
export default {
  fn: 'rma',
  area: 'tests',
  category: 'meta-analysis',
  title: { en: "Random-effects meta-analysis and meta-regression", ja: "変量効果メタアナリシスとメタ回帰" },
  terms: { en: ["metafor", "random effects", "meta-analysis", "meta-regression", "effect estimates", "heterogeneity"], ja: ["metafor", "変量効果", "メタアナリシス", "メタ回帰", "効果量", "異質性"] },
  fits: true,
  overloads: [
    { id: 'sig-01', label: { en: 'Study estimates and variances', ja: '効果量と標本分散' }, columns: { yi: 'values', viOrOptions: 'values', 'maybeOptions.weights': 'values', 'maybeOptions.mods': 'matrix' }, columnKinds: { 'maybeOptions.mods': { kind: 'covariates' } }, example: { data: { dataset: 'generalized-q-studies' }, columns: { yi: 'yi', viOrOptions: 'vi' } } },
    { id: 'sig-01', key: 'escalc', hidden: ['viOrOptions'], label: { en: 'Effect-size calculation result', ja: '効果量計算の結果' }, models: { yi: ['escalc'] }, example: { data: { builtin: 'meta-binary' }, models: { yi: 'escalc' } } },
  ],
};
