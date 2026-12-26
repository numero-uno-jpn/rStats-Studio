// rStats.js factanal (rstats-ui metadata: tests-2.json).
export default {
  fn: 'factanal',
  area: 'tests',
  category: 'multivariate',
  title: { en: 'Maximum-likelihood factor analysis', ja: '最尤法による因子分析' },
  terms: {
    en: ['factor analysis', 'maximum likelihood', 'factor loadings', 'uniqueness', 'factor scores'],
    ja: ['因子分析', '最尤法', '因子負荷量', '独自性', '因子得点'],
  },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { x: 'matrix' }, columnKinds: { x: { kind: 'variables', min: 3, missing: 'leaveOut' } }, example: { data: { sample: 'iris' }, columns: { x: ['sepal length', 'sepal width', 'petal length', 'petal width'] }, values: { factors: 1 } } }],
};
