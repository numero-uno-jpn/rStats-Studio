// Synthetic ordinal ratings from three independent raters for agreement and reliability examples.
export default {
  id: 'rater-agreement',
  name: { en: 'Three-rater ordinal agreement', ja: '3 評価者の順序尺度評価' },
  description: {
    en: 'Twenty subjects independently rated by three raters on a five-category ordered scale.',
    ja: '20 人の対象を 3 人の評価者が 5 段階の順序尺度で独立に評価した合成データ。',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'All 20 rows were written by hand. Each row is one subject and the three columns are the ordinal ratings from raters A, B, and C. Ratings are mostly close with a few disagreements.',
  checked: '20 subjects, 3 complete integer ratings per subject, all values in 1..5. Raters show variation and non-identical ratings; no missing values.',
  variables: [
    { name: 'rater_a', type: 'integer', role: 'ordinal', levels: [1, 2, 3, 4, 5] },
    { name: 'rater_b', type: 'integer', role: 'ordinal', levels: [1, 2, 3, 4, 5] },
    { name: 'rater_c', type: 'integer', role: 'ordinal', levels: [1, 2, 3, 4, 5] },
  ],
  rows: [
    [4, 4, 5], [3, 4, 4], [5, 5, 4], [2, 2, 3], [4, 3, 4],
    [1, 2, 1], [3, 3, 3], [5, 4, 5], [2, 3, 2], [4, 4, 4],
    [3, 2, 3], [5, 5, 5], [1, 1, 2], [4, 5, 4], [2, 2, 2],
    [3, 4, 3], [5, 4, 4], [2, 1, 2], [4, 3, 5], [3, 3, 4],
  ],
};
