// rStats.js epiSssimpleestc (rstats-ui metadata: tests-1.json).
export default {
  fn: 'epiSssimpleestc',
  area: 'tests',
  category: 'describe',
  title: { en: 'Sample size to estimate a mean', ja: '平均推定の標本サイズ' },
  terms: {
    en: ['sample size', 'mean estimation', 'simple random sampling', 'standard deviation', 'precision'],
    ja: ['標本サイズ', '平均の推定', '単純無作為抽出', '標準偏差', '推定精度'],
  },
  overloads: [{ id: 'sig-01', example: { values: { xbar: 70, sigma: 12, epsilon: 3, 'options.error': 'absolute', 'options.confLevel': 0.95 } } }],
};
