// rStats.js corTest (rstats-ui metadata: tests.json).
export default {
  fn: 'corTest',
  area: 'tests',
  category: 'relationships',
  title: { en: 'Correlation test', ja: '相関検定' },
  terms: {
    en: ['correlation', 'Pearson', 'Kendall', 'Spearman', 'association'],
    ja: ['相関検定', 'ピアソン', 'ケンドール', 'スピアマン', '関連性'],
  },
  overloads: [
    {
      id: 'sig-02',
      label: { en: 'Formula', ja: '式' },
      formula: {
        path: 'formula',
        template: '~ {x} + {y}',
        slots: {
          x: { role: 'predictor', label: { en: 'First variable', ja: '1 つ目の列' } },
          y: { role: 'predictor', label: { en: 'Second variable', ja: '2 つ目の列' } },
        },
      },
      example: { data: { sample: 'palmer-penguins' }, slots: { x: 'bill_length_mm', y: 'flipper_length_mm' } },
    },
  ],
};
