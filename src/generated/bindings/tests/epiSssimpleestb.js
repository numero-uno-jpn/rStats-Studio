// rStats.js epiSssimpleestb (rstats-ui metadata: tests-1.json).
export default {
  fn: 'epiSssimpleestb',
  area: 'tests',
  category: 'describe',
  title: { en: 'Sample size to estimate a proportion', ja: '比率推定の標本サイズ' },
  terms: {
    en: ['sample size', 'proportion estimation', 'simple random sampling', 'sensitivity', 'specificity'],
    ja: ['標本サイズ', '比率の推定', '単純無作為抽出', '感度', '特異度'],
  },
  overloads: [{ id: 'sig-01', example: { values: { Py: 0.20, epsilon: 0.10, 'options.se': 0.90, 'options.sp': 0.95, 'options.confLevel': 0.95 } } }],
};
