// rStats.js epiSsninfb (rstats-ui metadata: tests-1.json).
export default {
  fn: 'epiSsninfb',
  area: 'tests',
  category: 'compare',
  title: { en: 'Non-inferiority sample size for proportions', ja: '比率の非劣性検定の標本サイズ' },
  terms: {
    en: ['non-inferiority', 'two proportions', 'sample size', 'statistical power', 'clinical trial'],
    ja: ['非劣性', '2 比率', '標本サイズ', '検出力', '臨床試験'],
  },
  // Hidden: accepted, but without effect on this calculation.
  overloads: [{ id: 'sig-01', solves: [['options.n'], ['options.power']], hidden: ['options.type', 'options.sidedTest'], example: { values: { treat: 0.68, control: 0.65, delta: 0.05, 'options.power': 0.80, 'options.alpha': 0.05 } } }],
};
