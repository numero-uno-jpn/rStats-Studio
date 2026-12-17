// rStats.js rmaMv (rstats-ui metadata: tests-4.json).
export default {
  fn: 'rmaMv',
  area: 'tests',
  category: 'meta-analysis',
  title: { en: "Multilevel and multivariate meta-analysis", ja: "多層・多変量メタアナリシス" },
  terms: { en: ["multilevel meta-analysis", "multivariate meta-analysis", "rma.mv", "sampling covariance", "random effects"], ja: ["多層メタアナリシス", "多変量メタアナリシス", "rma.mv", "標本共分散", "変量効果"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { yi: 'values', V: 'matrix', 'options.mods': 'matrix', 'options.slab': 'values' }, hidden: ['options.R'] }],
};
