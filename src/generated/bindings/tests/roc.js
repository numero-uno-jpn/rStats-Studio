// rStats.js roc (rstats-ui metadata: tests-4.json).
export default {
  fn: 'roc',
  area: 'tests',
  category: 'relationships',
  title: { en: "Receiver operating characteristic curve", ja: "受信者動作特性 (ROC) 曲線" },
  terms: { en: ["ROC curve", "AUC", "sensitivity", "specificity", "binary classification"], ja: ["ROC曲線", "AUC", "感度", "特異度", "二値分類"] },
  fits: true,
  overloads: [
    { id: 'sig-01', levels: false, label: { en: 'Response and predictor values', ja: '応答と予測値' }, columns: { response: 'values', predictor: 'values' }, example: { data: { sample: 'breast-cancer-wisconsin-diagnostic' }, columns: { response: 'Diagnosis', predictor: 'radius1' }, values: { 'options.levels': ['B', 'M'] } } },
    { id: 'sig-02', levels: false, label: { en: 'Formula', ja: '式' }, formula: { path: 'formula', template: '{response} ~ {predictor}', slots: { response: { role: 'response', label: { en: 'Outcome', ja: '結果の列' } }, predictor: { role: 'predictor', label: { en: 'Predictor', ja: '予測スコアの列' } } } }, example: { data: { sample: 'breast-cancer-wisconsin-diagnostic' }, slots: { response: 'Diagnosis', predictor: 'texture1' }, values: { 'options.levels': ['B', 'M'] } } },
  ],
};
