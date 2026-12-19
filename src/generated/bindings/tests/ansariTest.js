// rStats.js ansariTest (rstats-ui metadata: tests.json).
export default {
  fn: 'ansariTest',
  area: 'tests',
  category: 'compare',
  title: { en: 'Ansari–Bradley test', ja: 'アンサリ・ブラッドリー検定' },
  terms: {
    en: ['Ansari-Bradley', 'scale test', 'two samples', 'nonparametric', 'dispersion'],
    ja: ['アンサリ・ブラッドリー検定', '尺度の検定', '2標本', 'ノンパラメトリック', '散布度'],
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
      example: { data: { sample: 'palmer-penguins' }, slots: { response: 'body_mass_g', group: 'sex' } },
    },
    {
      id: 'sig-01',
      label: { en: 'Two samples', ja: '2 標本' },
      columns: { x: 'values', y: 'values' },
      example: { values: { x: [-1.0, -0.6, -0.2, 0.2, 0.6, 1.0], y: [-4.0, -2.4, -0.8, 0.8, 2.4, 4.0] } },
    }
  ],
};
