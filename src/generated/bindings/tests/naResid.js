// rStats.js naResid (rstats-ui metadata: tests-3.json).
export default {
  fn: 'naResid',
  area: 'tests',
  category: 'models',
  title: { en: "Restore omitted rows in fitted-model outputs", ja: "当てはめ結果の除外行を復元" },
  terms: { en: ["missing rows", "NA action", "residual padding", "fitted model", "excluded observations"], ja: ["欠測行", "NA action", "残差の補完", "当てはめモデル", "除外観測"] },
  overloads: [{ id: 'sig-01', models: { fit: ['lm', 'glm', 'coxph'] }, columns: { values: 'values' } }],
};
