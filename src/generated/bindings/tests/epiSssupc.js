// rStats.js epiSssupc (rstats-ui metadata: tests-1.json).
export default {
  fn: 'epiSssupc',
  area: 'tests',
  category: 'compare',
  title: { en: 'Superiority sample size for means', ja: '平均の優越性検定の標本サイズ' },
  terms: {
    en: ['superiority', 'two means', 'sample size', 'statistical power', 'clinical trial'],
    ja: ['優越性', '2 平均', '標本サイズ', '検出力', '臨床試験'],
  },
  // Hidden: accepted, but without effect on this calculation.
  overloads: [{ id: 'sig-01', solves: [['options.n'], ['options.power']], hidden: ['options.type'], example: { values: { treat: 74, control: 70, sigma: 12, delta: 3, 'options.power': 0.80, 'options.alpha': 0.05 } } }],
};
