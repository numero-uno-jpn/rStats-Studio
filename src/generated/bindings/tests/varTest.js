// rStats.js varTest (rstats-ui metadata: tests.json).
export default {
  fn: 'varTest',
  area: 'tests',
  category: 'compare',
  title: { en: 'Variance ratio test', ja: '分散比の検定' },
  terms: {
    en: ['variance ratio', 'F test', 'two variances', 'homogeneity of variance'],
    ja: ['分散比', 'F 検定', '2 標本の分散', '等分散性'],
  },
  overloads: [
    {
      id: 'sig-02',
      label: { en: 'Formula', ja: '式' },
      formula: {
        path: 'formula',
        template: '{response} ~ {group}',
        slots: {
          response: { role: 'response', label: { en: 'Outcome', ja: '結果の列' } },
          group: { role: 'group', label: { en: 'Group', ja: '群の列' } },
        },
      },
    },
  ],
};
