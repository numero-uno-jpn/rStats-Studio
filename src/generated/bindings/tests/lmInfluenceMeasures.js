// rStats.js lmInfluenceMeasures (rstats-ui metadata: tests-2.json).
export default {
  fn: 'lmInfluenceMeasures',
  area: 'tests',
  category: 'models',
  title: { en: "Influence measures for a linear model", ja: "線形モデルの影響指標" },
  terms: { en: ["linear model","influence measures","influence diagnostics","outliers","case deletion"], ja: ["線形モデル","影響指標","影響診断","外れ値","ケース削除"] },
  overloads: [{ id: 'sig-01', models: { fit: ['lm'] }, example: { data: { sample: 'palmer-penguins' }, models: { fit: 'lm' } } }],
};
