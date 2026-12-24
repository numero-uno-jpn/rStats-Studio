// rStats.js zTest (rstats-ui metadata: tests-5.json).
export default {
  fn: 'zTest', area: 'tests', category: 'compare',
  title: { en: "Z test for one or two means", ja: "1 標本または 2 標本の Z 検定" },
  terms: { en: ["z test", "known standard deviation", "mean test", "one sample", "two samples"], ja: ["Z検定", "既知標準偏差", "平均検定", "1標本", "2標本"] },
  overloads: [{ id: 'sig-01', basic: ['options.sigmaX', 'options.sigmaY'], columns: { x: 'values', y: 'values' }, example: { data: { dataset: 'matched-binary-tests' }, columns: { x: 'sample_a', y: 'sample_b' }, values: { 'options.sigmaX': 1.2, 'options.sigmaY': 1.3 } }}],
};
