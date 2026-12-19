// Synthetic independent two-group binomial counts for exact 2 × 2 tests.
export default {
  id: 'independent-proportion-table',
  name: { en: 'Independent group proportions (2 × 2)', ja: '独立 2 群の比率 (2 × 2)' },
  description: {
    en: 'Successes and non-successes in two independent groups.',
    ja: '独立した 2 群の成功数と非成功数。',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'Written by hand: group A has 42 successes and 18 non-successes; group B has 35 successes and 23 non-successes.',
  checked: 'Two rows and two count columns. Group totals are 60 and 58; all counts are non-negative integers and each success count is no greater than its group total.',
  variables: [
    { name: 'group', type: 'text', role: 'nominal', levels: ['A', 'B'] },
    { name: 'events', type: 'integer', role: 'continuous' },
    { name: 'non_events', type: 'integer', role: 'continuous' },
  ],
  rows: [['A', 42, 18], ['B', 35, 23]],
};
