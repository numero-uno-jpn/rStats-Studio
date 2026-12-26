// rStats.js clmm (rstats-ui metadata: mixed-1.json).
export default {
  fn: 'clmm',
  area: 'mixed',
  category: 'models',
  title: { en: "Cumulative link mixed model", ja: "累積リンク混合モデル" },
  terms: { en: ["ordinal mixed model", "cumulative link", "random effects", "ordered response", "ordinal regression"], ja: ["順序混合モデル", "累積リンク", "ランダム効果", "順序応答", "順序回帰"] },
  fits: true,
  overloads: [{ id: 'sig-01', formula: { path: 'formula', template: '{response} ~ {predictors} + (1 | {group})', slots: { response: { role: 'response', label: { en: 'Ordered outcome', ja: '目的変数 (順序のあるカテゴリ)' } }, predictors: { role: 'predictor', multiple: true, label: { en: 'Predictors', ja: '説明変数' } }, group: { role: 'group', label: { en: 'Repeated within (person, site, …)', ja: 'くり返しのまとまり (同じ人・施設など)' } } } }, columns: { 'options.weights': 'values' }, hidden: ['options.contrasts'], example: { data: { dataset: 'ordinal-longitudinal' }, slots: { response: 'rating', predictors: ['time', 'treatment'], group: 'subject_id' }, values: { 'options.levels': { rating: [1, 2, 3, 4, 5] } } } }],
};
