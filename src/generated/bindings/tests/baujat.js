// rStats.js baujat (rstats-ui metadata: tests.json).
export default {
  fn: 'baujat',
  area: 'tests',
  category: 'meta-analysis',
  title: { en: 'Baujat plot coordinates', ja: 'Baujat プロットの座標' },
  terms: {
    en: ['Baujat plot', 'meta-analysis', 'heterogeneity', 'influence', 'study contribution'],
    ja: ['Baujatプロット', 'メタアナリシス', '異質性', '影響度', '研究の寄与'],
  },
  overloads: [
    {
      id: 'sig-01',
      models: { m: ['metagen', 'metabin', 'metacont', 'metainc', 'metaprop', 'metamean', 'metarate', 'metacor'] },
      example: { data: { builtin: 'meta-regression' }, models: { m: 'metagen' } },
    }
  ],
};
