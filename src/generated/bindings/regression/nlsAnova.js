// rStats.js nlsAnova (rstats-ui metadata: regression-1.json).
export default {
  fn: 'nlsAnova',
  area: 'regression',
  category: 'models',
  title: { en: "Analysis of variance for nested nonlinear models", ja: "入れ子非線形モデルの分散分析" },
  terms: { en: ["nonlinear regression", "nested models", "analysis of variance", "model comparison", "nls"], ja: ["非線形回帰", "入れ子モデル", "分散分析", "モデル比較", "nls"] },
  overloads: [{ id: 'sig-01', models: { fits: { kinds: ['nls'], multiple: true } }, example: { data: { dataset: 'self-start-logistic' }, models: { fits: [{ fn: 'nls', formula: 'response ~ 90 / (1 + exp((xmid - dose) / scal))', values: { 'options.start': { xmid: 5, scal: 1 } } }, 'nls'] } } }],
};
