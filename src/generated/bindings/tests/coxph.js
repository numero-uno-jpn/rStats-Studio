// rStats.js coxph (rstats-ui metadata: tests.json). Sample binding for docs/rstats-ui/CHATGPT_BRIEF.md.
export default {
  fn: 'coxph',
  area: 'tests',
  category: 'survival',
  title: { en: 'Cox proportional hazards model', ja: 'Cox 比例ハザードモデル' },
  terms: {
    en: ['cox', 'proportional hazards', 'hazard ratio', 'survival regression', 'time to event'],
    ja: ['コックス', '比例ハザード', 'ハザード比', '生存時間', 'イベントまでの時間'],
  },
  fits: true,
  overloads: [
    {
      id: 'sig-02',
      label: { en: 'Formula', ja: '式' },
      formula: {
        path: 'formula',
        template: 'Surv({time}, {event}) ~ {covariates}',
        slots: {
          time: { role: 'time', label: { en: 'Time', ja: '時間の列' } },
          event: { role: 'event', label: { en: 'Event', ja: 'イベントの列' } },
          covariates: { multiple: true, label: { en: 'Covariates', ja: '共変量' } },
        },
      },
      columns: { 'options.weights': 'values', 'options.id': 'values' },
      hidden: ['options.tt', 'options.contrasts', 'options.init'],
    },
  ],
};
