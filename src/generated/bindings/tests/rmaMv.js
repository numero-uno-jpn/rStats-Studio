// rStats.js rmaMv (rstats-ui metadata: tests-4.json).
export default {
  fn: 'rmaMv',
  area: 'tests',
  category: 'meta-analysis',
  title: { en: "Multilevel and multivariate meta-analysis", ja: "多層・多変量メタアナリシス" },
  terms: { en: ["multilevel meta-analysis", "multivariate meta-analysis", "rma.mv", "sampling covariance", "random effects"], ja: ["多層メタアナリシス", "多変量メタアナリシス", "rma.mv", "標本共分散", "変量効果"] },
  fits: true,
  overloads: [
    { id: 'sig-01', label: { en: 'Sampling covariance matrix', ja: '標本共分散行列' }, columns: { yi: 'values', V: 'matrix', 'options.mods': 'matrix', 'options.slab': 'values' }, columnKinds: { V: { kind: 'covariance', square: true, order: 'table', missing: 'stop' }, 'options.mods': { kind: 'covariates' } }, hidden: ['options.R', 'options.cvvc'], example: { data: { dataset: 'meta-analysis-variance-data' }, columns: { yi: 'yi', V: ['v_col1', 'v_col2'], 'options.slab': 'study_id' } } },
    { id: 'sig-01', key: 'variances', label: { en: 'Sampling variances', ja: '標本分散' }, columns: { yi: 'values', V: 'values', 'options.mods': 'matrix', 'options.slab': 'values' }, columnKinds: { 'options.mods': { kind: 'covariates' } }, hidden: ['options.R', 'options.cvvc'], example: { data: { dataset: 'meta-analysis-variance-data' }, columns: { yi: 'yi', V: 'vi', 'options.slab': 'study_id' } } },
  ],
};
