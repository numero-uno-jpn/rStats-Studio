// rStats.js onewayTest (rstats-ui metadata: tests.json).
export default {
  fn: 'onewayTest',
  area: 'tests',
  category: 'compare',
  title: { en: 'One-way test', ja: '一元配置検定' },
  terms: {
    en: ['one-way analysis', 'compare means', 'Welch test', 'equal variances', 'multiple groups'],
    ja: ['一元配置', '平均の比較', 'ウェルチ検定', '等分散', '多群比較'],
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
     example: { data: { sample: 'palmer-penguins' }, slots: { response: 'body_mass_g', group: 'species' }, levels: { species: ['Adelie', 'Chinstrap', 'Gentoo'] } },},
  ],
};
