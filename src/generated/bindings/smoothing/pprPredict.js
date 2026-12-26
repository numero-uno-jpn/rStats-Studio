// rStats.js pprPredict (rstats-ui metadata: smoothing-1.json).
export default {
  fn: 'pprPredict',
  area: 'smoothing',
  category: 'models',
  title: { en: "Predictions from a projection pursuit regression model", ja: "射影追跡回帰モデルの予測" },
  terms: { en: ["projection pursuit regression", "prediction", "ridge functions", "new predictor matrix", "ppr"], ja: ["射影追跡回帰", "予測", "リッジ関数", "新しい説明変数行列", "ppr"] },
  overloads: [{ id: 'sig-01', models: { fit: ['ppr'] }, columns: { newx: 'matrix' }, columnKinds: { newx: { kind: 'modelColumns', order: 'model' } }, example: { data: { sample: 'iris' }, models: { fit: 'ppr' }, columns: { newx: ['petal length', 'petal width', 'sepal width'] } } }],
};
