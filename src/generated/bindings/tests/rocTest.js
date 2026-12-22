// rStats.js rocTest (rstats-ui metadata: tests-4.json).
export default {
  fn: 'rocTest', area: 'tests', category: 'relationships',
  title: { en: "Comparison of two ROC curves", ja: "2 本の ROC 曲線の比較" },
  terms: { en: ["ROC comparison", "DeLong test", "Venkatraman test", "AUC difference", "bootstrap"], ja: ["ROC比較", "DeLong検定", "Venkatraman検定", "AUC差", "ブートストラップ"] },
  overloads: [
    { id: 'sig-01', label: { en: 'Two fitted ROC curves', ja: '2 つの当てはめ済み ROC 曲線' }, models: { roc1: ['roc'], roc2: ['roc'] }, example: { data: { sample: 'breast-cancer-wisconsin-diagnostic' }, models: { roc1: 'roc', roc2: 'roc' } } },
    { id: 'sig-02', levels: false, label: { en: 'Response and two predictors', ja: '応答と 2 つの予測値' }, columns: { response: 'values', predictor1: 'values', predictor2: 'values' }, example: { data: { sample: 'breast-cancer-wisconsin-diagnostic' }, columns: { response: 'Diagnosis', predictor1: 'radius1', predictor2: 'texture1' }, values: { 'options.levels': ['B', 'M'] } } },
  ],
};
