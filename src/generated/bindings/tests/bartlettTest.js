// rStats.js bartlettTest (rstats-ui metadata: tests.json).
export default {
  fn: 'bartlettTest',
  area: 'tests',
  category: 'compare',
  title: { en: "Bartlett's test", ja: 'バートレット検定' },
  terms: {
    en: ['Bartlett', 'homogeneity of variance', 'equal variances', 'multiple groups'],
    ja: ['バートレット検定', '等分散性', '分散の等質性', '多群比較'],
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
      example: { data: { sample: 'palmer-penguins' }, slots: { response: 'body_mass_g', group: 'species' } },
    },
  ],
};
