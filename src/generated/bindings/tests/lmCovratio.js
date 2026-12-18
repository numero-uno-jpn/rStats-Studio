// rStats.js lmCovratio (rstats-ui metadata: tests-2.json).
export default {
  fn: 'lmCovratio',
  area: 'tests',
  category: 'models',
  title: { en: "COVRATIO for a linear model", ja: "線形モデルの COVRATIO" },
  terms: { en: ["linear model","COVRATIO","influence diagnostics","case deletion","regression diagnostics"], ja: ["線形モデル","COVRATIO","影響診断","ケース削除","回帰診断"] },
  overloads: [{ id: 'sig-01', models: { fit: ['lm'] }, example: { data: { sample: 'palmer-penguins' }, models: { fit: 'lm' } } }],
};
