// rStats.js crr (rstats-ui metadata: tests-1.json).
export default {
  fn: 'crr',
  area: 'tests',
  category: 'survival',
  title: { en: 'Fine–Gray subdistribution hazards model', ja: 'Fine–Gray サブ分布ハザードモデル' },
  terms: {
    en: ['Fine-Gray model', 'competing risks', 'subdistribution hazard', 'cumulative incidence', 'survival regression'],
    ja: ['Fine–Gray モデル', '競合リスク', 'サブ分布ハザード', '累積発生関数', '生存時間回帰'],
  },
  fits: true,
  overloads: [
    {
      id: 'sig-01',
      columns: {
        time: 'values',
        status: 'values',
        cov1: 'matrix',
        'options.cengroup': 'values',
      }, columnKinds: { cov1: { kind: 'covariates' } },
      hidden: ['options.tf', 'options.cov2'],
      example: { data: { dataset: 'competing-risks-cohort' }, columns: { time: 'follow_up_time', status: 'status', cov1: ['treatment_score', 'age_years'] } },
    },
  ],
};
