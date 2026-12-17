// rStats.js mcnemarTest (rstats-ui metadata: tests-2.json).
export default {
  fn: 'mcnemarTest',
  area: 'tests',
  category: 'relationships',
  title: { en: "McNemar's test for paired categorical data", ja: "対応のあるカテゴリデータの McNemar 検定" },
  terms: { en: ["McNemar test", "paired categorical data", "marginal homogeneity", "symmetry", "paired samples"], ja: ["McNemar検定", "対応カテゴリデータ", "周辺同質性", "対称性", "対応標本"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values', y: 'values' }, hidden: ['options.levels'] }],
};
