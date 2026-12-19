// rStats.js multiclassRoc (rstats-ui metadata: tests-3.json).
export default {
  fn: 'multiclassRoc',
  area: 'tests',
  category: 'relationships',
  title: { en: "Multiclass area under the ROC curve", ja: "多クラス ROC 曲線下面積" },
  terms: { en: ["multiclass ROC", "AUC", "Hand Till", "classification", "class scores"], ja: ["多クラスROC", "AUC", "Hand–Till", "分類", "クラススコア"] },
  overloads: [{ id: 'sig-01', columns: { response: 'values', predictor: 'values' }  , example: { data: { sample: 'palmer-penguins' }, columns: { response: 'species', predictor: 'bill_length_mm' } }}],
};
