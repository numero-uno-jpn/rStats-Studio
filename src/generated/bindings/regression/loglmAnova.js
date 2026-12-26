// rStats.js loglmAnova (rstats-ui metadata: regression-1.json).
export default {
  fn: 'loglmAnova',
  area: 'regression',
  category: 'models',
  title: { en: "Likelihood-ratio tests between log-linear models", ja: "対数線形モデル間の尤度比検定" },
  terms: { en: ["log-linear model", "likelihood ratio", "nested models", "saturated model", "contingency table"], ja: ["対数線形モデル", "尤度比", "入れ子モデル", "飽和モデル", "分割表"] },
  overloads: [{ id: 'sig-01', models: { fits: { kinds: ['loglm'], multiple: true } }, example: { data: { dataset: 'bicycle-helmets' }, models: { fits: ['loglm', { fn: 'loglm', formula: 'people ~ age_group * helmet + helmet * head_injury' }] } } }],
};
