// rStats.js manova (rstats-ui metadata: multivariate-1.json).
export default {
  fn: 'manova',
  area: 'multivariate',
  category: 'multivariate',
  title: { en: "Multivariate analysis of variance", ja: "多変量分散分析" },
  terms: { en: ["MANOVA", "multivariate analysis of variance", "multiple responses", "multivariate model", "Wilks"], ja: ["多変量分散分析", "MANOVA", "複数の応答変数", "多変量モデル", "Wilks"] },
  fits: true,
  overloads: [{
    id: 'sig-01',
    factorTerms: true,
    formula: {
      path: 'formula',
      template: 'cbind({response1}, {response2}) ~ {predictors}',
      slots: {
        response1: { label: { en: 'First response', ja: '第 1 応答変数' } },
        response2: { label: { en: 'Second response', ja: '第 2 応答変数' } },
        predictors: { role: 'predictor', multiple: true, order: 'sequential', label: { en: 'Predictors', ja: '説明変数' } },
      },
    },
    example: { data: { sample: 'iris' }, slots: { response1: 'sepal.length', response2: 'sepal.width', predictors: ['class'] } },
  }],
};
