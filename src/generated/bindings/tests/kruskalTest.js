// rStats.js kruskalTest (rstats-ui metadata: tests.json).
export default {
  fn: 'kruskalTest',
  area: 'tests',
  category: 'compare',
  title: { en: 'Kruskal–Wallis test', ja: 'クラスカル・ウォリス検定' },
  terms: {
    en: ['kruskal-wallis', 'rank sum test', 'nonparametric', 'independent groups', 'group comparison'],
    ja: ['クラスカル・ウォリス検定', '順位和検定', 'ノンパラメトリック', '独立した群', '群間比較'],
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
