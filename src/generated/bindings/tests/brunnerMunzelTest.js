// rStats.js brunnerMunzelTest (rstats-ui metadata: tests.json).
export default {
  fn: 'brunnerMunzelTest',
  area: 'tests',
  category: 'compare',
  title: { en: 'Brunner–Munzel test', ja: 'ブルナー・マンゼル検定' },
  terms: {
    en: ['Brunner-Munzel', 'relative effect', 'two samples', 'nonparametric', 'unequal variances'],
    ja: ['ブルナー・マンゼル検定', '相対効果', '2標本', 'ノンパラメトリック', '不等分散'],
  },
  overloads: [
    {
      id: 'sig-01',
      columns: { x: 'values', y: 'values' },
      example: { data: { dataset: 'matched-binary-tests' }, columns: { x: 'sample_a', y: 'sample_b' } },
    }
  ],
};
