// rStats.js logTOST (rstats-ui metadata: tests-2.json).
export default {
  fn: 'logTOST',
  area: 'tests',
  category: 'compare',
  title: { en: "Two one-sided tests for equivalence of log means", ja: "対数平均比の同等性に関する 2 つの片側検定" },
  terms: { en: ["TOST", "equivalence test", "log means", "geometric means", "bioequivalence", "paired samples"], ja: ["TOST", "同等性検定", "対数平均", "幾何平均", "生物学的同等性", "対応標本"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values', y: 'values' }, example: { data: { dataset: 'paired-measurements' }, columns: { x: 'method_a', y: 'method_b' }, values: { 'options.paired': true, 'options.eqb': 1.25 } } }],
};
