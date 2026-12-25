// rStats.js epiSsequc (rstats-ui metadata: tests-1.json).
export default {
  fn: 'epiSsequc',
  area: 'tests',
  category: 'compare',
  title: { en: 'Equivalence sample size for means', ja: '平均の同等性検定の標本サイズ' },
  terms: {
    en: ['equivalence', 'two means', 'sample size', 'statistical power', 'clinical trial'],
    ja: ['同等性', '2 平均', '標本サイズ', '検出力', '臨床試験'],
  },
  // Hidden: accepted, but without effect on this calculation.
  overloads: [{ id: 'sig-01', solves: [['options.n'], ['options.power']], hidden: ['options.sidedTest'], example: { values: { treat: 72, control: 70, sigma: 10, delta: 5, 'options.power': 0.80, 'options.alpha': 0.05 } } }],
};
