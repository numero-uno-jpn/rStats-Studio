// rStats.js varRoc (rstats-ui metadata: tests-5.json).
export default {
  fn: 'varRoc', area: 'tests', category: 'relationships',
  title: { en: "Variance of a ROC area", ja: "ROC 曲線下面積の分散" },
  terms: { en: ["ROC", "AUC variance", "DeLong", "bootstrap", "Obuchowski", "partial AUC"], ja: ["ROC", "AUCの分散", "DeLong", "ブートストラップ", "Obuchowski", "部分AUC"] },
  overloads: [{ id: 'sig-01', models: { curve: ['roc'] }, example: { data: { sample: 'breast-cancer-wisconsin-diagnostic' }, models: { curve: 'roc' } }}],
};
