// rStats.js epiSssupb (rstats-ui metadata: tests-1.json).
export default {
  fn: 'epiSssupb',
  area: 'tests',
  category: 'compare',
  title: { en: 'Superiority sample size for proportions', ja: '比率の優越性検定の標本サイズ' },
  terms: {
    en: ['superiority', 'two proportions', 'sample size', 'statistical power', 'clinical trial'],
    ja: ['優越性', '2 比率', '標本サイズ', '検出力', '臨床試験'],
  },
  // Hidden: accepted, but without effect on this calculation.
  overloads: [{ id: 'sig-01', solves: [['options.n'], ['options.power']], hidden: ['options.type'], example: { values: { treat: 0.70, control: 0.60, delta: 0.05, 'options.power': 0.80, 'options.alpha': 0.05 } } }],
};
