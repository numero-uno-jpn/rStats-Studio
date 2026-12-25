// rStats.js epiSsninfc (rstats-ui metadata: tests-1.json).
export default {
  fn: 'epiSsninfc',
  area: 'tests',
  category: 'compare',
  title: { en: 'Non-inferiority sample size for means', ja: '平均の非劣性検定の標本サイズ' },
  terms: {
    en: ['non-inferiority', 'two means', 'sample size', 'statistical power', 'clinical trial'],
    ja: ['非劣性', '2 平均', '標本サイズ', '検出力', '臨床試験'],
  },
  // Hidden: accepted, but without effect on this calculation.
  overloads: [{ id: 'sig-01', solves: [['options.n'], ['options.power']], hidden: ['options.type', 'options.sidedTest'], example: { values: { treat: 71, control: 70, sigma: 10, delta: 4, 'options.power': 0.80, 'options.alpha': 0.05 } } }],
};
