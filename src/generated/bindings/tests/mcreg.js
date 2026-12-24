// rStats.js mcreg (rstats-ui metadata: tests-2.json).
export default {
  fn: 'mcreg', area: 'tests', category: 'models',
  title: { en: "Method comparison regression", ja: "測定法比較回帰" },
  terms: { en: ["method comparison", "Deming regression", "Passing Bablok", "Bland Altman", "measurement methods", "Theil Sen"], ja: ["測定法比較", "Deming回帰", "Passing–Bablok", "Bland–Altman", "測定法", "Theil–Sen"] },
  overloads: [{ id: 'sig-01', more: ['options.threshold'], columns: { x: 'values', y: 'values' }, example: { data: { dataset: 'paired-measurements' }, columns: { x: 'method_a', y: 'method_b' } } }],
};
