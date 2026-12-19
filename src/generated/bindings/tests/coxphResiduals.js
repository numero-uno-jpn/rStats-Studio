// rStats.js coxphResiduals (rstats-ui metadata: tests.json).
export default {
  fn: 'coxphResiduals',
  area: 'tests',
  category: 'survival',
  title: { en: 'Cox model residuals', ja: 'Cox モデルの残差' },
  terms: {
    en: ['Cox model', 'residuals', 'score residuals', 'dfbeta', 'dfbetas'],
    ja: ['Coxモデル', '残差', 'スコア残差', 'dfbeta', 'dfbetas'],
  },
  overloads: [
    {
      id: 'sig-01',
      example: { data: { sample: 'survival-cohort' }, models: { fit: 'coxph' }, values: { 'options.type': 'dfbetas' } },
      models: { fit: ['coxph'] },
      columns: { 'options.collapse': 'values' },
    }
  ],
};
