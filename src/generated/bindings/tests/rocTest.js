// rStats.js rocTest (rstats-ui metadata: tests-4.json).
export default {
  fn: 'rocTest',
  area: 'tests',
  category: 'relationships',
  title: { en: "Comparison of two ROC curves", ja: "2 本の ROC 曲線の比較" },
  terms: { en: ["ROC comparison", "DeLong test", "Venkatraman test", "AUC difference", "bootstrap"], ja: ["ROC比較", "DeLong検定", "Venkatraman検定", "AUC差", "ブートストラップ"] },
  overloads: [{ id: 'sig-01', models: { roc1: ['roc'], roc2: ['roc'] } }],
};
