// rStats.js lm (rstats-ui metadata: tests.json). Sample binding for docs/rstats-ui/CHATGPT_BRIEF.md.
export default {
  fn: 'lm',
  area: 'tests',
  category: 'models',
  title: { en: 'Linear model', ja: '線形モデル' },
  terms: {
    en: ['linear regression', 'least squares', 'ancova', 'linear model'],
    ja: ['線形回帰', '重回帰', '最小二乗', '共分散分析'],
  },
  fits: true,
  overloads: [
    {
      id: 'sig-01',
      label: { en: 'Formula', ja: '式' },
      formula: {
        path: 'formula',
        template: '{response} ~ {predictors}',
        slots: {
          response: { role: 'response', label: { en: 'Outcome', ja: '目的変数' } },
          predictors: { role: 'predictor', multiple: true, label: { en: 'Predictors', ja: '説明変数' } },
        },
      },
      columns: { 'options.weights': 'values' },
      hidden: ['options.contrasts'],
      example: { data: { sample: 'palmer-penguins' }, slots: { response: 'body_mass_g', predictors: ['bill_length_mm', 'flipper_length_mm', 'species'] }, levels: { bill_length_mm: [], flipper_length_mm: [], species: ['Adelie', 'Chinstrap', 'Gentoo'] } },
    },
  ],
};
