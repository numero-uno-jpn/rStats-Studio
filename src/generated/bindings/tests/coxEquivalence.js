// rStats.js coxEquivalence (rstats-ui metadata: tests.json).
export default {
  fn: 'coxEquivalence',
  area: 'tests',
  category: 'survival',
  title: { en: 'Cox model equivalence sample size', ja: 'Cox モデルの同等性検定の標本サイズ' },
  terms: {
    en: ['Cox model', 'sample size', 'equivalence test', 'hazard ratio', 'power'],
    ja: ['Coxモデル', '標本サイズ', '同等性検定', 'ハザード比', '検出力'],
  },
  overloads: [
    {
      id: 'sig-01',
      example: { values: { alpha: 0.05, beta: 0.2, loghr: 0.1, p1: 0.5, d: 0.4, delta: 0.3 } },
    }
  ],
};
