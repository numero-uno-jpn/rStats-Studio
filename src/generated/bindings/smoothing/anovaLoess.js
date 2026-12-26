// rStats.js anovaLoess (rstats-ui metadata: smoothing-1.json).
export default {
  fn: 'anovaLoess',
  area: 'smoothing',
  category: 'models',
  title: { en: "Compare nested LOESS fits", ja: "入れ子 LOESS モデルの比較" },
  terms: { en: ["LOESS", "nested models", "analysis of variance", "F test", "degrees of freedom"], ja: ["LOESS", "入れ子モデル", "分散分析", "F検定", "自由度"] },
  overloads: [{ id: 'sig-01', models: { fits: { kinds: ['loess'], multiple: true } }, example: { data: { sample: 'iris' }, models: { fits: [{ fn: 'loess', columns: { x: ['petal length'], y: 'sepal length' }, values: { 'options.span': 0.75, 'options.degree': 1, 'options.family': 'gaussian' } }, { fn: 'loess', columns: { x: ['petal length'], y: 'sepal length' }, values: { 'options.span': 0.5, 'options.degree': 2, 'options.family': 'gaussian' } }] } } }],
};
