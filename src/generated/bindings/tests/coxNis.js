// rStats.js coxNis (rstats-ui metadata: tests.json).
export default {
  fn: 'coxNis',
  area: 'tests',
  category: 'survival',
  title: { en: 'Cox model non-inferiority sample size', ja: 'Cox モデルの非劣性検定の標本サイズ' },
  terms: {
    en: ['Cox model', 'sample size', 'non-inferiority', 'superiority', 'hazard ratio'],
    ja: ['Coxモデル', '標本サイズ', '非劣性', '優越性', 'ハザード比'],
  },
  overloads: [
    {
      id: 'sig-01',
      example: { values: { alpha: 0.05, beta: 0.2, loghr: 0.5, p1: 0.5, d: 0.4, delta: 0.2 } },
    }
  ],
};
