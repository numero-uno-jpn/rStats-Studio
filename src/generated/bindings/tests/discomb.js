// rStats.js discomb (rstats-ui metadata: tests-1.json).
export default {
  fn: 'discomb',
  area: 'tests',
  category: 'meta-analysis',
  title: { en: 'Additive component network meta-analysis', ja: '加法的成分ネットワークメタ解析' },
  terms: {
    en: ['component network meta-analysis', 'additive components', 'treatment effects', 'disconnected network'],
    ja: ['成分ネットワークメタ解析', '加法的成分', '治療効果', '非連結ネットワーク'],
  },
  overloads: [
    {
      id: 'sig-01',
      columns: {
        TE: 'values',
        seTE: 'values',
        treat1: 'values',
        treat2: 'values',
        studlab: 'values',
      },
      example: { data: { builtin: 'network-meta' }, columns: { TE: 'Effect', seTE: 'SE', treat1: 'Treatment 1', treat2: 'Treatment 2', studlab: 'Study' }, values: { 'options.inactive': 'A' } },
    },
  ],
};
