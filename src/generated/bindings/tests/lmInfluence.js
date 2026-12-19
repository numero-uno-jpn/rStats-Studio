// rStats.js lmInfluence (rstats-ui metadata: tests-2.json).
export default {
  fn: 'lmInfluence',
  area: 'tests',
  category: 'models',
  title: { en: "Influence diagnostics for a linear model", ja: "線形モデルの影響診断量" },
  terms: { en: ["linear model","influence diagnostics","leverage","DFBETA","case deletion"], ja: ["線形モデル","影響診断","てこ比","DFBETA","ケース削除"] },
  overloads: [{ id: 'sig-01', models: { fit: ['lm'] }, example: { data: { sample: 'palmer-penguins' }, models: { fit: 'lm' } } }],
};
