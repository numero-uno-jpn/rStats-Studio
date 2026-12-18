// rStats.js flignerTest (rstats-ui metadata: tests.json).
export default {
  fn: 'flignerTest',
  area: 'tests',
  category: 'compare',
  title: { en: 'Fligner–Killeen test', ja: 'フリグナー・キリーン検定' },
  terms: {
    en: ['Fligner-Killeen', 'homogeneity of variance', 'median-based', 'robust variance test'],
    ja: ['フリグナー・キリーン検定', '等分散性', '中央値に基づく', '頑健な分散検定'],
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
      example: { data: { sample: 'palmer-penguins' }, slots: { response: 'body_mass_g', group: 'species' }, levels: { species: ['Adelie', 'Chinstrap', 'Gentoo'] } },
    },
  ],
};
