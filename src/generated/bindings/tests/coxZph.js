// rStats.js coxZph (rstats-ui metadata: tests.json).
export default {
  fn: 'coxZph',
  area: 'tests',
  category: 'survival',
  title: { en: 'Proportional hazards test', ja: '比例ハザード性の検定' },
  terms: {
    en: ['Cox model', 'proportional hazards', 'Schoenfeld residuals', 'time interaction', 'cox.zph'],
    ja: ['Coxモデル', '比例ハザード性', 'Schoenfeld残差', '時間との交互作用', 'cox.zph'],
  },
  overloads: [
    {
      id: 'sig-01',
      example: { data: { sample: 'survival-cohort' }, models: { fit: 'coxph' } },
      models: { fit: ['coxph'] },
      hidden: ['options.transform', 'options.terms'],
    }
  ],
};
