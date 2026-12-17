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
        template: '~ {variables}',
        slots: {
          variables: { role: 'predictor', multiple: true, label: { en: 'Variables', ja: '変数' } },
        },
      },
    },
  ],
};
