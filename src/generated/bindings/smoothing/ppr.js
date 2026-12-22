// rStats.js ppr (rstats-ui metadata: smoothing-1.json).
export default {
  fn: 'ppr',
  area: 'smoothing',
  category: 'models',
  title: { en: "Projection pursuit regression", ja: "射影追跡回帰" },
  terms: { en: ["projection pursuit regression", "ridge functions", "SMART algorithm", "nonlinear regression", "ppr"], ja: ["射影追跡回帰", "リッジ関数", "SMARTアルゴリズム", "非線形回帰", "ppr"] },
  fits: true,
  overloads: [{ id: 'sig-02', factorTerms: true, formula: { path: 'formula', template: '{response} ~ {predictors}', slots: { response: { role: 'response', label: { en: 'Outcome', ja: '応答' } }, predictors: { role: 'predictor', multiple: true, label: { en: 'Predictors', ja: '説明変数' } } } }, columns: { 'options.weights': 'values' }, example: { data: { sample: 'iris' }, slots: { response: 'sepal.length', predictors: ['petal.length', 'petal.width', 'sepal.width'] }, values: { 'options.nterms': 2, 'options.maxTerms': 3, 'options.optlevel': 2 } } }],
};
