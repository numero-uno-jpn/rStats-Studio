// rStats.js polyserial (rstats-ui metadata: tests-3.json).
export default {
  fn: 'polyserial',
  area: 'tests',
  category: 'relationships',
  title: { en: "Polyserial correlation", ja: "ポリシリアル相関" },
  terms: { en: ["polyserial correlation", "numeric and ordinal", "latent bivariate normal", "categorical association"], ja: ["ポリシリアル相関", "数値変数と順序変数", "潜在二変量正規", "カテゴリ関連"] },
  overloads: [{ id: 'sig-02', columns: { x: 'values', y: 'values' }  , example: { data: { dataset: 'rater-agreement' }, columns: { x: 'rater_a', y: 'rater_b' } }}],
};
