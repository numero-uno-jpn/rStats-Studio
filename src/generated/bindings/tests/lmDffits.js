// rStats.js lmDffits (rstats-ui metadata: tests-2.json).
export default {
  fn: 'lmDffits',
  area: 'tests',
  category: 'models',
  title: { en: "DFFITS for a linear model", ja: "線形モデルの DFFITS" },
  terms: { en: ["linear model","DFFITS","influence diagnostics","fitted values","case deletion"], ja: ["線形モデル","DFFITS","影響診断","予測値","ケース削除"] },
  overloads: [{ id: 'sig-01', models: { fit: ['lm'] }, example: { data: { sample: 'palmer-penguins' }, models: { fit: 'lm' } } }],
};
