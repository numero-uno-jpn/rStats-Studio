// A small synthetic 2 × 2 table for diagnostic-test accuracy examples.
export default {
  id: 'diagnostic-accuracy-table',
  name: { en: 'Diagnostic test accuracy (2 × 2)', ja: '診断検査の精度 (2 × 2)' },
  description: {
    en: 'A synthetic index-test result cross-tabulated against a reference disease status. Rows are reference-positive and reference-negative; columns are test-positive and test-negative.',
    ja: '基準となる疾患状態と指標検査結果の合成クロス集計。行は基準陽性・基準陰性、列は検査陽性・検査陰性。',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'Written by hand: 50 reference-positive cases (45 true positives, 5 false negatives) and 50 reference-negative cases (10 false positives, 40 true negatives).',
  checked: 'The table has 2 rows and 2 count columns. Row totals are 50 and 50; column totals are 55 and 45; all cells are non-negative integers. Sensitivity is 45/50 = 0.90 and specificity is 40/50 = 0.80.',
  variables: [
    { name: 'reference_status', type: 'text', role: 'nominal', levels: ['positive', 'negative'] },
    { name: 'test_positive', type: 'integer', role: 'continuous' },
    { name: 'test_negative', type: 'integer', role: 'continuous' },
  ],
  rows: [
    ['positive', 45, 5],
    ['negative', 10, 40],
  ],
};
