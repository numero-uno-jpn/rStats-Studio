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
      levelSlots: ['covariates'],
      label: { en: 'Formula', ja: '式' },
      formula: {
        path: 'formula',
        template: 'Surv({time}, {event}) ~ {covariates}',
        slots: {
          time: { role: 'time', label: { en: 'Time', ja: '時間の列' } },
          event: { role: 'event', label: { en: 'Event', ja: 'イベントの列' } },
          covariates: { role: 'covariates', multiple: true, label: { en: 'Predictors', ja: '説明変数' } },
        },
      },
      columns: { 'options.weights': 'values', 'options.id': 'values' },
      hidden: ['options.tt', 'options.contrasts'],
      example: { data: { sample: 'survival-cohort' }, slots: { time: 'follow_up_time', event: 'event', covariates: ['treatment', 'age_years', 'biomarker_z'] }, levels: { event: [0, 1] } },
    },
    {
      // The same overload with strata: a separate baseline hazard per stratum (not a covariate).
      id: 'sig-02',
      levelSlots: ['covariates'],
      key: 'strata',
      label: { en: 'Formula with strata', ja: '層のある式' },
      formula: {
        path: 'formula',
        template: 'Surv({time}, {event}) ~ {covariates} + strata({strata})',
        slots: {
          time: { role: 'time', label: { en: 'Time', ja: '時間の列' } },
          event: { role: 'event', label: { en: 'Event', ja: 'イベントの列' } },
          covariates: { role: 'covariates', multiple: true, label: { en: 'Predictors', ja: '説明変数' } },
          strata: { role: 'strata', label: { en: 'Strata', ja: '層の列' } },
        },
      },
      columns: { 'options.weights': 'values', 'options.id': 'values' },
      hidden: ['options.tt', 'options.contrasts'],
      example: { data: { sample: 'survival-cohort' }, slots: { time: 'follow_up_time', event: 'event', covariates: ['age_years', 'biomarker_z'], strata: 'treatment' }, levels: { event: [0, 1] } },
    },
  ],
};
