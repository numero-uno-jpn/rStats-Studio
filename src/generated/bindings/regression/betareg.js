// rStats.js betareg (rstats-ui metadata: regression-1.json).
export default {
  fn: 'betareg', area: 'regression', category: 'models',
  title: { en: "Beta regression", ja: "ベータ回帰" },
  terms: { en: ["beta regression", "proportions", "rates", "precision model", "maximum likelihood", "bias reduction"], ja: ["ベータ回帰", "比率", "率", "精度モデル", "最尤法", "バイアス低減"] },
  fits: true,
  overloads: [{ id: 'sig-01', factorTerms: true, formula: { path: 'formula', template: '{response} ~ {predictors}', slots: { response: { role: 'response', label: { en: 'Proportion', ja: '比率の列' } }, predictors: { role: 'predictor', multiple: true, label: { en: 'Predictors', ja: '説明変数' } } } }, hidden: ['options.contrasts'], example: { data: { dataset: 'beta-proportions' }, slots: { response: 'proportion', predictors: ['x', 'group'] } }}],
};
