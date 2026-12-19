// rStats.js glmnetCoef (rstats-ui metadata: regression-1.json).
export default {
  fn: 'glmnetCoef',
  area: 'regression',
  category: 'models',
  title: { en: "Coefficients from a penalized GLM", ja: "罰則付き GLM の係数" },
  terms: { en: ["glmnet", "coefficients", "lasso", "ridge", "penalty path", "regularization"], ja: ["glmnet", "係数", "Lasso", "Ridge", "罰則パス", "正則化"] },
  overloads: [
    { id: 'sig-01', label: { en: 'Scalar response model', ja: '単一応答モデル' }, models: { fit: ['glmnet'] }, example: { data: { sample: 'iris' }, models: { fit: 'glmnet' } } },
    { id: 'sig-02', label: { en: 'Multinomial model', ja: '多項モデル' }, models: { fit: ['glmnet'] } },
  ],
};
