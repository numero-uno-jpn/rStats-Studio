// rStats.js loglm (rstats-ui metadata: regression-1.json).
export default {
  fn: 'loglm',
  area: 'regression',
  category: 'models',
  title: { en: "Log-linear model for a contingency table", ja: "分割表の対数線形モデル" },
  terms: { en: ["log-linear model", "contingency table", "marginal model", "hierarchical model", "MASS"], ja: ["対数線形モデル", "分割表", "周辺モデル", "階層モデル", "MASS"] },
  fits: true,
  overloads: [{ id: 'sig-01', formula: { path: 'formula', template: '~ {group}', slots: { group: { role: 'group', multiple: true, label: { en: 'Table dimensions', ja: '表の次元' } } } }, columns: { data: 'matrix' } }],
};
