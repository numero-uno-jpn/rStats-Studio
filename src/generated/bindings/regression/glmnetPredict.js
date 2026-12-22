// rStats.js glmnetPredict (rstats-ui metadata: regression-1.json).
export default {
  fn: 'glmnetPredict',
  area: 'regression',
  category: 'models',
  title: { en: "Predictions from a penalized GLM", ja: "罰則付き GLM の予測" },
  terms: { en: ["glmnet", "prediction", "new predictor matrix", "class probabilities", "linear predictor"], ja: ["glmnet", "予測", "新しい説明変数行列", "クラス確率", "線形予測子"] },
  overloads: [
    { id: 'sig-01', label: { en: 'Scalar response model', ja: '単一応答モデル' }, models: { fit: ['glmnet'] }, columns: { newx: 'matrix' }, columnKinds: { newx: { kind: 'modelColumns', order: 'model', missing: 'leaveOut' } }, example: { data: { sample: 'iris' }, models: { fit: 'glmnet' }, columns: { newx: ['sepal.length', 'sepal.width', 'petal.width'] } } },
    { id: 'sig-03', label: { en: 'Multinomial model (numeric prediction)', ja: '多項モデル (数値予測)' }, models: { fit: ['glmnet'] }, columns: { newx: 'matrix' }, columnKinds: { newx: { kind: 'modelColumns', order: 'model', missing: 'leaveOut' } } },
  ],
};
