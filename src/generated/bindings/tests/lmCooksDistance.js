// rStats.js lmCooksDistance (rstats-ui metadata: tests-2.json).
export default {
  fn: 'lmCooksDistance',
  area: 'tests',
  category: 'models',
  title: { en: "Cook's distances for a linear model", ja: "線形モデルの Cook 距離" },
  terms: { en: ["linear model","Cook's distance","influence diagnostics","outliers","case influence"], ja: ["線形モデル","Cook距離","影響診断","外れ値","ケース影響"] },
  overloads: [{ id: 'sig-01', models: { fit: ['lm'] }, example: { data: { sample: 'palmer-penguins' }, models: { fit: 'lm' } } }],
};
