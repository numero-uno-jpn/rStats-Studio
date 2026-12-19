// rStats.js psiHampel (rstats-ui metadata: regression-1.json).
export default {
  fn: 'psiHampel',
  area: 'regression',
  category: 'models',
  title: { en: "Hampel psi function", ja: "Hampel の ψ 関数" },
  terms: { en: ["Hampel psi", "robust regression", "influence function", "redescending score", "standardized residuals"], ja: ["Hampelのψ", "ロバスト回帰", "影響関数", "再下降スコア", "標準化残差"] },
  overloads: [{ id: 'sig-01', columns: { u: 'values' }, example: { data: { dataset: 'standardized-residual-grid' }, columns: { u: 'u' } } }],
};
