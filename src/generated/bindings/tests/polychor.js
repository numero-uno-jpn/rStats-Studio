// rStats.js polychor (rstats-ui metadata: tests-3.json).
export default {
  fn: 'polychor',
  area: 'tests',
  category: 'relationships',
  title: { en: "Polychoric correlation", ja: "ポリコリック相関" },
  terms: { en: ["polychoric correlation", "ordinal variables", "latent bivariate normal", "categorical association"], ja: ["ポリコリック相関", "順序変数", "潜在二変量正規", "カテゴリ関連"] },
  overloads: [
    { id: 'sig-02', label: { en: 'Contingency table', ja: '分割表' }, columns: { table: 'matrix' }, columnKinds: { table: { kind: 'counts', min: 2, order: 'grades', missing: 'stop' } }  , example: { data: { dataset: 'paired-test-agreement' }, columns: { table: ['after_positive', 'after_negative'] } }},
    { id: 'sig-04', label: { en: 'Two ordinal variables', ja: '2 つの順序変数' }, columns: { x: 'values', y: 'values' }  , example: { data: { dataset: 'matched-binary-tests' }, columns: { x: 'response_a', y: 'response_b' } }},
  ],
};
