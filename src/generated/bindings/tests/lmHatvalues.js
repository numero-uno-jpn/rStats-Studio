// rStats.js lmHatvalues (rstats-ui metadata: tests-2.json).
export default {
  fn: 'lmHatvalues',
  area: 'tests',
  category: 'models',
  title: { en: "Hat values for a linear model", ja: "線形モデルのハット値" },
  terms: { en: ["linear model","hat values","leverage","influence diagnostics","model matrix"], ja: ["線形モデル","ハット値","てこ比","影響診断","モデル行列"] },
  overloads: [{ id: 'sig-01', models: { fit: ['lm'] }, example: { data: { sample: 'palmer-penguins' }, models: { fit: 'lm' } } }],
};
