// rStats.js polr (rstats-ui metadata: regression-1.json).
export default {
  fn: 'polr',
  area: 'regression',
  category: 'models',
  title: { en: "Proportional-odds ordinal regression", ja: "比例オッズ順序ロジスティック回帰" },
  terms: { en: ["ordinal regression", "proportional odds", "cumulative link", "ordered response", "MASS polr"], ja: ["順序ロジスティック回帰", "比例オッズ", "累積リンク", "順序応答", "MASS polr"] },
  fits: true,
  overloads: [{ id: 'sig-01', formula: { path: 'formula', template: '{response} ~ {predictors}', slots: { response: { role: 'response', label: { en: 'Ordered response', ja: '目的変数 (順序のあるカテゴリ)' } }, predictors: { role: 'predictor', multiple: true, label: { en: 'Predictors', ja: '説明変数' } } } }, columns: { 'options.weights': 'values', 'options.offset': 'values' }, hidden: ['options.contrasts'], example: { data: { sample: 'student-performance' }, slots: { response: 'health', predictors: ['age', 'absences', 'G3'] }, columnRoles: { health: 'ordinal' }, values: { 'options.levels': { health: [1, 2, 3, 4, 5] } } } }],
};
