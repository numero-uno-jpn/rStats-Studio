// rStats.js mcnemarTest (rstats-ui metadata: tests-2.json).
export default {
  fn: 'mcnemarTest',
  area: 'tests',
  category: 'relationships',
  title: { en: "McNemar's test for paired categorical data", ja: "対応のあるカテゴリデータの McNemar 検定" },
  terms: { en: ["McNemar test", "paired categorical data", "marginal homogeneity", "symmetry", "paired samples"], ja: ["McNemar検定", "対応カテゴリデータ", "周辺同質性", "対称性", "対応標本"] },
  overloads: [
    { id: 'sig-01', label: { en: 'Paired samples', ja: '対応のある標本' }, columns: { x: 'values', y: 'values' }, example: { data: { dataset: 'matched-binary-tests' }, columns: { x: 'response_a', y: 'response_b' }, levels: { x: [0, 1], y: [0, 1] } } },
    { id: 'sig-01', key: 'table', label: { en: 'Contingency table', ja: '分割表' }, columns: { x: 'matrix' }, example: { data: { dataset: 'paired-test-agreement' }, columns: { x: ['after_positive', 'after_negative'] } } },
  ],
};
