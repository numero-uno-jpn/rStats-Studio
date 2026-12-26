// rStats.js rqAnova (rstats-ui metadata: regression-1.json).
export default {
  fn: 'rqAnova',
  area: 'regression',
  category: 'models',
  title: { en: "Wald comparisons for quantile regression", ja: "分位点回帰の Wald 比較" },
  terms: { en: ["quantile regression", "Wald test", "nested models", "multiple quantiles", "slope equality"], ja: ["分位点回帰", "Wald検定", "入れ子モデル", "複数分位点", "傾きの等値"] },
  overloads: [
    { id: 'sig-01', label: { en: 'Single fitted model', ja: '単一の当てはめモデル' }, models: { fit: ['rq'] }, example: { data: { dataset: 'numerical-stress' }, models: { fit: 'rq' } } },
    { id: 'sig-02', label: { en: 'Joint test across quantiles', ja: '分位点間の同時検定' }, models: { fit: ['rq'] }, example: { data: { dataset: 'numerical-stress' }, models: { fit: 'rq' }, values: { joint: true } } },
    { id: 'sig-03', label: { en: 'Separate tests across quantiles', ja: '分位点ごとの個別検定' }, models: { fit: ['rq'] }, example: { data: { dataset: 'numerical-stress' }, models: { fit: 'rq' }, values: { joint: false } } },
    { id: 'sig-05', label: { en: 'Compare with a reduced model', ja: '縮小モデルとの比較' }, models: { fit: ['rq'], reduced: ['rq'] }, example: { data: { dataset: 'rehab-programme' }, models: { fit: { fn: 'rq', slots: { response: 'walk_metres', predictors: ['age', 'severity', 'joined'] }, levels: {}, values: { 'options.tau': 0.5 } }, reduced: { fn: 'rq', slots: { response: 'walk_metres', predictors: ['age', 'severity'] }, levels: {}, values: { 'options.tau': 0.5 } } } } },
  ],
};
