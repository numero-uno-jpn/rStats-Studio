// rStats.js anovaLoess (rstats-ui metadata: smoothing-1.json).
export default {
  fn: 'anovaLoess',
  area: 'smoothing',
  category: 'smoothing',
  title: { en: "Compare nested LOESS fits", ja: "入れ子 LOESS モデルの比較" },
  terms: { en: ["LOESS", "nested models", "analysis of variance", "F test", "degrees of freedom"], ja: ["LOESS", "入れ子モデル", "分散分析", "F検定", "自由度"] },
  overloads: [{ id: 'sig-01', models: { fits: { kinds: ['loess'], multiple: true } } }],
};
