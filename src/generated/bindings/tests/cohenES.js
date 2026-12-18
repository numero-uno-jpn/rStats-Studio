// rStats.js cohenES (rstats-ui metadata: tests.json).
export default {
  fn: 'cohenES',
  area: 'tests',
  category: 'describe',
  title: { en: 'Cohen conventional effect sizes', ja: 'Cohen の慣用的効果量' },
  terms: {
    en: ['Cohen', 'effect size', 'small medium large', 'power analysis'],
    ja: ['Cohen', '効果量', '小・中・大', '検出力分析'],
  },
  overloads: [
    {
      id: 'sig-01',
      label: { en: 'Direct arguments', ja: '直接指定' },
      example: { values: { test: 'anov', size: 'medium' } },
    },
    {
      id: 'sig-02',
      label: { en: 'Options object', ja: 'オプション指定' },
      example: { values: { test: 'anov', 'options.size': 'medium' } },
    }
  ],
};
