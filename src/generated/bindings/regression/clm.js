// rStats.js clm (rstats-ui metadata: regression-1.json).
export default {
  fn: 'clm', area: 'regression', category: 'models',
  title: { en: "Cumulative link model", ja: "累積リンクモデル" },
  terms: { en: ["ordinal regression", "cumulative link", "proportional odds", "ordered response", "ordinal model"], ja: ["順序ロジスティック回帰", "累積リンク", "比例オッズ", "順序応答", "順序モデル"] },
  fits: true,
  overloads: [{ id: 'sig-01', formula: { path: 'formula', template: '{response} ~ {predictors}', slots: { response: { role: 'response', label: { en: 'Ordered response', ja: '目的変数 (順序のあるカテゴリ)' } }, predictors: { role: 'predictor', multiple: true, label: { en: 'Predictors', ja: '説明変数' } } } }, hidden: ['options.contrasts'], example: { data: { dataset: 'ordinal-longitudinal' }, slots: { response: 'rating', predictors: ['time', 'treatment'] }, levels: { rating: [1, 2, 3, 4, 5] } }}],
};
