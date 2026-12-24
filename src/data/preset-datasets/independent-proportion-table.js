// Synthetic independent two-group binomial counts for exact 2 × 2 tests.
export default {
  id: 'independent-proportion-table',
  name: {
    en: 'Independent group proportions (2 × 2)',
    ja: '独立 2 群の比率 (2 × 2)',
    zh: '两个独立组的比例（2 × 2）',
    ko: '독립된 두 군의 비율 (2 × 2)',
    es: 'Proporciones de dos grupos independientes (2 × 2)',
    de: 'Anteile in zwei unabhängigen Gruppen (2 × 2)',
    fr: 'Proportions de deux groupes indépendants (2 × 2)',
    'pt-BR': 'Proporções de dois grupos independentes (2 × 2)',
  },
  description: {
    en: 'Successes and non-successes in two independent groups.',
    ja: '独立した 2 群の成功数と非成功数。',
    zh: '两个独立组中成功与未成功的人数。',
    ko: '독립된 두 군에서 성공한 수와 그렇지 않은 수.',
    es: 'Éxitos y no éxitos en dos grupos independientes.',
    de: 'Erfolge und Misserfolge in zwei unabhängigen Gruppen.',
    fr: 'Succès et échecs dans deux groupes indépendants.',
    'pt-BR': 'Sucessos e insucessos em dois grupos independentes.',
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
