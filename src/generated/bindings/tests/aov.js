// rStats.js aov (rstats-ui metadata: tests.json).
export default {
  fn: 'aov',
  area: 'tests',
  category: 'compare',
  title: { en: "Analysis of variance (all options)", ja: "分散分析 (全オプション)" },
  terms: {
    en: ['ANOVA', 'analysis of variance', 'one-way', 'factorial', 'linear model'],
    ja: ['分散分析', '一元配置', '要因計画', '線形モデル', 'ANOVA'],
  },
  fits: true,
  overloads: [
    {
      id: 'sig-02',
      formula: {
        path: 'formula',
        template: '{response} ~ {predictors}',
        slots: {
          response: { role: 'response', label: { en: 'Outcome', ja: '結果の列' } },
          predictors: { role: 'predictor', multiple: true, order: 'sequential', label: { en: 'Predictors', ja: '説明変数' } },
        },
      },
      example: { data: { sample: 'palmer-penguins' }, slots: { response: 'body_mass_g', predictors: ['bill_length_mm', 'flipper_length_mm', 'bill_depth_mm', 'species'] } },
    }
  ],
};
