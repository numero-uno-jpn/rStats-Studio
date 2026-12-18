// rStats.js coxEquality (rstats-ui metadata: tests.json).
export default {
  fn: 'coxEquality',
  area: 'tests',
  category: 'survival',
  title: { en: 'Cox model equality sample size', ja: 'Cox モデルの同等性検定の標本サイズ' },
  terms: {
    en: ['Cox model', 'sample size', 'equality test', 'hazard ratio', 'power'],
    ja: ['Coxモデル', '標本サイズ', '同等性検定', 'ハザード比', '検出力'],
  },
  overloads: [
    {
      id: 'sig-01',
      example: { values: { alpha: 0.05, beta: 0.2, loghr: -0.3566749439, p1: 0.5, d: 0.4 } },
    }
  ],
};
