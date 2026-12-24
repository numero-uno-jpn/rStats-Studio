// rStats.js tost (rstats-ui metadata: tests-4.json).
export default {
  fn: 'tost', area: 'tests', category: 'compare',
  title: { en: "Two one-sided tests for equivalence of means", ja: "平均の同等性に関する 2 つの片側検定" },
  terms: { en: ["TOST", "equivalence test", "two means", "equivalence margin", "Welch t test"], ja: ["TOST", "同等性検定", "2平均", "同等性マージン", "Welchのt検定"] },
  overloads: [{ id: 'sig-01', basic: ['options.epsilon'], columns: { x: 'values', y: 'values' }, example: { data: { dataset: 'paired-measurements' }, columns: { x: 'method_a', y: 'method_b' }, values: { 'options.epsilon': 1.25, 'options.paired': true } }}],
};
