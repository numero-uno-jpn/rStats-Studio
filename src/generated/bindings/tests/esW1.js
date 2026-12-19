// rStats.js esW1 (rstats-ui metadata: tests-1.json).
export default {
  fn: 'esW1',
  area: 'tests',
  category: 'compare',
  title: { en: 'Effect size w for goodness of fit', ja: '適合度検定の効果量 w' },
  terms: {
    en: ['Cohen w', 'effect size', 'goodness of fit', 'category probabilities', 'chi-squared test'],
    ja: ['Cohen の w', '効果量', '適合度', 'カテゴリ確率', 'カイ二乗検定'],
  },
  overloads: [{ id: 'sig-01', example: { values: { p0: [0.5, 0.3, 0.2], p1: [0.4, 0.35, 0.25] } } }],
};
