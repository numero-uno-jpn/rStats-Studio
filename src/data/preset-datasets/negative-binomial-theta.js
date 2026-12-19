// Small synthetic count/mean vectors for negative-binomial theta estimators.
export default {
  id: 'negative-binomial-theta',
  name: { en: 'Negative-binomial theta example', ja: '負の二項 θ 推定例' },
  description: {
    en: 'Eight overdispersed counts with the common fitted mean from an intercept-only Poisson model.',
    ja: '切片のみの Poisson モデルによる共通 fitted mean と、過分散を示す8件の合成計数。',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'The count vector is a deterministic synthetic example. The fitted mean 4.875 is the sample mean (39/8), as from an intercept-only Poisson model.',
  checked: '8 finite non-negative integer counts; all means are positive and equal to 4.875; dfr is 7 for the intercept-only Poisson fit. The counts are deliberately overdispersed relative to the fitted Poisson means.',
  variables: [
    { name: 'y', type: 'integer', role: 'continuous' },
    { name: 'mu', type: 'number', role: 'continuous' },
  ],
  rows: [
    [0, 4.875],
    [3, 4.875],
    [1, 4.875],
    [9, 4.875],
    [4, 4.875],
    [20, 4.875],
    [2, 4.875],
    [0, 4.875],
  ],
};
